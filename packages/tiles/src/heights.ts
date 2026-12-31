import { EXTENT } from '@urbarium/grid';
import sharp from 'sharp';

import type { Bounds } from '@urbarium/grid';

interface Grid {
    west: number;
    north: number;
    cell: number;
    /** How far contour lines are smoothed at least, in cells. */
    softness: number;
}

/** Area of input/heights.png, see input/README.md. */
const DUESSEL: Grid = { west: 359_320, north: 5_682_776, cell: 16, softness: 1.5 };
/** Area of input/heights-square.png. */
export const SQUARE: Grid = { west: EXTENT.west, north: EXTENT.north, cell: 40, softness: 0.5 };

export interface Terrain {
    /** Metres above sea level, row by row from the north-west corner. */
    heights: number[];
    width: number;
    height: number;
    softness: number;
    /** Position of a grid point, counted from the outer corner of the first cell. */
    positionOf: (column: number, row: number) => [east: number, north: number];
}

/** Whether the heights reach to every edge of an area. */
export function reaches({ width, height, positionOf }: Terrain, area: Bounds): boolean {
    const [west, north] = positionOf(0, 0);
    const [east, south] = positionOf(width, height);
    return area.west >= west && area.east <= east && area.south >= south && area.north <= north;
}

export async function loadTerrain(file: string, area = DUESSEL): Promise<Terrain> {
    const { data, info } = await sharp(file)
        .toColourspace('grey16')
        .raw({ depth: 'ushort' })
        .toBuffer({ resolveWithObject: true });
    const decimetres = new Uint16Array(data.buffer, data.byteOffset, data.byteLength / 2);
    const { width, height, channels } = info;

    return {
        heights: Array.from({ length: width * height }, (_, index) => (decimetres[index * channels] ?? 0) / 10),
        width,
        height,
        softness: area.softness,
        positionOf: (column, row) => [area.west + column * area.cell, area.north - row * area.cell],
    };
}
