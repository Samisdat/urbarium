import { EXTENT, SHOWN } from './extent.ts';
import { FINISHED, intersect } from './finished.ts';

import type { Bounds } from './extent.ts';

export const TILE_SIZE = 1024;

/** Metres per pixel for every zoom level (ADR 0007). */
const RESOLUTIONS = [64, 32, 16, 8, 4, 2, 1, 0.5, 0.25] as const;

/** Levels of the embroidered map. */
export const TILE_LEVELS = { min: 0, max: 6 } as const;

/** Levels of the aerial view. It exists only where a scene is finished (ADR 0040). */
export const AERIAL_LEVELS = { min: 6, max: 8 } as const;

/** The finest level of the overview. Finer ones exist only where farms are known (ADR 0007). */
export const OVERVIEW_LEVEL = 4;

/** Where tiles of a level exist. */
const areasOf = (level: number): readonly Bounds[] => (level <= OVERVIEW_LEVEL ? [SHOWN] : FINISHED);

export interface TileId {
    level: number;
    column: number;
    row: number;
}

export function resolutionOf(level: number): number {
    const resolution = RESOLUTIONS[level];
    if (resolution === undefined) throw new RangeError(`level ${level} does not exist`);
    return resolution;
}

export function tileBounds({ level, column, row }: TileId): Bounds {
    const size = TILE_SIZE * resolutionOf(level);
    const west = EXTENT.west + column * size;
    const north = EXTENT.north - row * size;
    return { west, north, east: west + size, south: north - size };
}

/** All tiles of a level that share area with `bounds`, row by row. */
export function tilesIn(bounds: Bounds, level: number): TileId[] {
    const size = TILE_SIZE * resolutionOf(level);
    const firstColumn = Math.floor((bounds.west - EXTENT.west) / size);
    const lastColumn = Math.ceil((bounds.east - EXTENT.west) / size) - 1;
    const firstRow = Math.floor((EXTENT.north - bounds.north) / size);
    const lastRow = Math.ceil((EXTENT.north - bounds.south) / size) - 1;

    const tiles: TileId[] = [];
    for (let row = firstRow; row <= lastRow; row++) {
        for (let column = firstColumn; column <= lastColumn; column++) tiles.push({ level, column, row });
    }
    return tiles;
}

/** The tiles of a level that exist, each one once. With `visible` only those that reach into it. */
export function tilesAt(level: number, areas = areasOf(level), visible: Bounds = EXTENT): TileId[] {
    const tiles = areas.flatMap(area => {
        const part = intersect(area, visible);
        return part === undefined ? [] : tilesIn(part, level);
    });
    return [...new Map(tiles.map(tile => [tilePath(tile), tile])).values()];
}

/** The coarsest tile level that is still sharp at `metresPerPixel` (physical pixels). */
export function levelFor(metresPerPixel: number): number {
    for (let level = TILE_LEVELS.min; level < TILE_LEVELS.max; level++) {
        // A little upscaling is invisible on cloth and saves three quarters of the tiles.
        if (resolutionOf(level) <= metresPerPixel * 1.5) return level;
    }
    return TILE_LEVELS.max;
}

export const tilePath = ({ level, column, row }: TileId): string => `${level}/${column}/${row}.webp`;
