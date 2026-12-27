import { EXTENT } from '@urbarium/grid';
import { blur2 } from 'd3-array';
import sharp from 'sharp';

import { SOIL_CELL } from './soil-cell.ts';

/** Soils rated this high count as good, and those 40 points below as fully poor. */
const GOOD = 75;
const POOR_SPAN = 40;
/** Steps of the soil map: groundwater within about 60 cm of the surface, and strong waterlogging. */
const HIGH_GROUNDWATER = [1, 2] as const;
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

/** Reads input/soil.png: rating, step of the groundwater and step of the waterlogging as red, green and blue. */
export async function loadSoil(file: string): Promise<Soil> {
    const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;
    const at = (cell: number, channel: number) => data[cell * channels + channel] ?? 0;
    const cells = Array.from({ length: width * height }, (_, cell) => cell);

    // A rating of 0 means that people have changed the ground too much to rate it.
    const known = cells.map(cell => Number(at(cell, 0) > 0));
    const poor = cells.map(cell =>
        known[cell] === 1 ? Math.min(1, Math.max(0, (GOOD - at(cell, 0)) / POOR_SPAN)) : 0
    );
    const weight = { data: [...known], width, height };
    const nearby = { data: [...poor], width, height };
    blur2(weight, SURROUNDINGS);
    blur2(nearby, SURROUNDINGS);
    const poorness = Float32Array.from(cells, cell =>
        known[cell] === 1 ? (poor[cell] ?? 0) : (nearby.data[cell] ?? 0) / Math.max(weight.data[cell] ?? 0, 1e-6)
    );

    return (x, y, size) => {
        const first = (from: number) => Math.max(0, Math.ceil((from - size / 2) / SOIL_CELL - 0.5));
        const last = (from: number, count: number) => Math.min(count, Math.ceil((from + size / 2) / SOIL_CELL - 0.5));
        const [left, top] = [x - EXTENT.west, EXTENT.north - y];
        const sum: SoilHints = { poor: 0, wet: 0, waterlogged: 0 };
        let count = 0;
        for (let row = first(top); row < last(top, height); row++) {
            for (let column = first(left); column < last(left, width); column++) {
                const cell = row * width + column;
                sum.poor += poorness[cell] ?? 0;
                sum.wet += Number(HIGH_GROUNDWATER.some(step => step === at(cell, 1)));
                sum.waterlogged += Number(at(cell, 2) >= STRONG_WATERLOGGING);
                count++;
            }
        }
        const share = (value: number) => (count === 0 ? 0 : value / count);
        return { poor: share(sum.poor), wet: share(sum.wet), waterlogged: share(sum.waterlogged) };
    };
}
