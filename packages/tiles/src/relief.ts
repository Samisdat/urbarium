import { COVERAGE, EXTENT } from '@urbarium/grid';
import sharp from 'sharp';

import { SOIL_CELL } from './soil-cell.ts';

import type { Terrain } from './heights.ts';
import type { Relief } from './streams.ts';
import type { Bounds } from '@urbarium/grid';

/** Metres of land around the covered area. Brooks bring their water from there. */
const MARGIN = 4000;

/** The height between the centres of four cells. */
function heightAt({ heights, width, height, positionOf }: Terrain, x: number, y: number): number | undefined {
    const [west, north] = positionOf(0, 0);
    const [next] = positionOf(1, 0);
    const column = (x - west) / (next - west) - 0.5;
    const row = (north - y) / (next - west) - 0.5;
    const [left, top] = [Math.floor(column), Math.floor(row)];
    if (left < 0 || top < 0 || left + 1 >= width || top + 1 >= height) return undefined;
    const at = (c: number, r: number) => heights[r * width + c] ?? 0;
    const [right, down] = [column - left, row - top];
    return (
        (at(left, top) * (1 - right) + at(left + 1, top) * right) * (1 - down) +
        (at(left, top + 1) * (1 - right) + at(left + 1, top + 1) * right) * down
    );
}

/**
 * Heights and valley floors around Düssel on the grid of the soil map. `detail` wins where it knows the height, because
 * quarries, dumps and embankments are taken out of it (ADR 0021).
 */
export async function loadRelief(valleyFile: string, detail: Terrain, square: Terrain): Promise<Relief> {
    const area: Bounds = {
        west: Math.floor((COVERAGE.west - MARGIN) / SOIL_CELL) * SOIL_CELL,
        east: Math.ceil((COVERAGE.east + MARGIN) / SOIL_CELL) * SOIL_CELL,
        south: Math.floor((COVERAGE.south - MARGIN) / SOIL_CELL) * SOIL_CELL,
        north: Math.ceil((COVERAGE.north + MARGIN) / SOIL_CELL) * SOIL_CELL,
    };
    const columns = (area.east - area.west) / SOIL_CELL;
    const rows = (area.north - area.south) / SOIL_CELL;
    const floors = await sharp(valleyFile)
        .extract({
            left: (area.west - EXTENT.west) / SOIL_CELL,
            top: (EXTENT.north - area.north) / SOIL_CELL,
            width: columns,
            height: rows,
        })
        .toColourspace('b-w')
        .raw()
        .toBuffer();
    const heights = Float64Array.from({ length: columns * rows }, (_, index) => {
        const x = area.west + ((index % columns) + 0.5) * SOIL_CELL;
        const y = area.north - (Math.floor(index / columns) + 0.5) * SOIL_CELL;
        return heightAt(detail, x, y) ?? heightAt(square, x, y) ?? 0;
    });
    const valleys = Uint8Array.from(floors, value => Number(value > 127));
    return { heights, valleys, columns, cell: SOIL_CELL, west: area.west, north: area.north };
}
