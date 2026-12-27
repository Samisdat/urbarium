import { EXTENT } from '@urbarium/grid';
import { blur2 } from 'd3-array';
import sharp from 'sharp';

import { SOIL_CELL } from './soil-cell.ts';

/** Soils rated this high count as good, and those 40 points below as fully poor. */
const GOOD = 75;
const POOR_SPAN = 40;
/** Steps of the soil map: groundwater within about 60 cm of the surface, and strong waterlogging. */
const HIGHEST_GROUNDWATER = 1;
const HIGH_GROUNDWATER = 2;
const STRONG_WATERLOGGING = 3;
/** Cells over which built-up and dug-up ground takes the soil of its surroundings, about 1 km. */
const SURROUNDINGS = 40;

/** What the soil says about a cell, each between 0 and 1. */
interface SoilHints {
    poor: number;
    /** Share of the cell with groundwater close to the surface. */
    wet: number;
    waterlogged: number;
}

export type Soil = (x: number, y: number, size: number) => SoilHints;

/** The first cell whose centre lies at or behind `distance` metres from the edge of the map. */
const firstCell = (distance: number) => Math.ceil(distance / SOIL_CELL - 0.5);

/** Reads input/soil.png: rating, step of the groundwater and step of the waterlogging as red, green and blue. */
export async function loadSoil(file: string): Promise<Soil> {
    const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;

    // A rating of 0 means that people have changed the ground too much to rate it. Typed arrays, because the map has
    // almost six million cells.
    const known = new Float32Array(width * height);
    const poorness = new Float32Array(width * height);
    for (let cell = 0; cell < known.length; cell++) {
        const rating = data[cell * channels] ?? 0;
        if (rating === 0) continue;
        known[cell] = 1;
        poorness[cell] = Math.min(1, Math.max(0, (GOOD - rating) / POOR_SPAN));
    }
    const weight = { data: known.slice(), width, height };
    const nearby = { data: poorness.slice(), width, height };
    blur2(weight, SURROUNDINGS);
    blur2(nearby, SURROUNDINGS);
    for (let cell = 0; cell < known.length; cell++) {
        if (known[cell] === 0) poorness[cell] = (nearby.data[cell] ?? 0) / Math.max(weight.data[cell] ?? 0, 1e-6);
    }

    return (x, y, size) => {
        const left = x - EXTENT.west - size / 2;
        const top = EXTENT.north - y - size / 2;
        const lastColumn = Math.min(width, firstCell(left + size));
        const lastRow = Math.min(height, firstCell(top + size));
        const sum: SoilHints = { poor: 0, wet: 0, waterlogged: 0 };
        let count = 0;
        for (let row = Math.max(0, firstCell(top)); row < lastRow; row++) {
            for (let column = Math.max(0, firstCell(left)); column < lastColumn; column++) {
                const cell = row * width + column;
                const groundwater = data[cell * channels + 1] ?? 0;
                sum.poor += poorness[cell] ?? 0;
                if (groundwater >= HIGHEST_GROUNDWATER && groundwater <= HIGH_GROUNDWATER) sum.wet++;
                if ((data[cell * channels + 2] ?? 0) >= STRONG_WATERLOGGING) sum.waterlogged++;
                count++;
            }
        }
        if (count === 0) return sum;
        return { poor: sum.poor / count, wet: sum.wet / count, waterlogged: sum.waterlogged / count };
    };
}
