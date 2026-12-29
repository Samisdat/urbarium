import { EXTENT } from '@urbarium/grid';
import { median } from 'd3-array';
import sharp from 'sharp';

import { SQUARE } from '../heights.ts';
import { SOIL_CELL } from '../soil-cell.ts';

import type { Terrain } from '../heights.ts';

/** One letter per square kilometre. */
export const LANDSCAPES = {
    B: 'Börde',
    R: 'Rheinebene',
    D: 'Sandstreifen am Bergrand',
    H: 'Hellweg und Ruhr',
    N: 'Niederberg',
    O: 'Bergische Hochfläche',
    S: 'Sauerland',
} as const;
type Landscape = keyof typeof LANDSCAPES;

const KILOMETRE = 1000;
/** Below this many rated cells of 1,600 the soil says nothing about a square kilometre. */
const FEWEST_RATED = 160;
/** Neighbours of nine, itself included, that outvote a single cell. */
const MAJORITY = 6;

/** Heights in metres and soil ratings, all of them assumptions that were set by looking at the result. */
const LIMITS = { boerde: 48, boerdeSoil: 60, hellweg: 55, hills: 75, upland: 230, goodSoil: 50, sand: 40 } as const;

/** Drawn by hand, in kilometres: the data do not show where Hellweg and Sauerland begin. */
const HELLWEG = { north: 5696, northEast: 5692, fromEast: 372 } as const;
const SAUERLAND = { east: 390, north: 5655 } as const;
/** From here on north the hills count as Niederberg even where the soil is poor. */
const NIEDERBERG_NORTH = 5674;

/** A rough course of the Rhine, north and east in kilometres. It only tells the two banks apart. */
const RHINE = [
    [5643, 357],
    [5650, 356.5],
    [5656, 352],
    [5662, 350],
    [5668, 346],
    [5674, 343],
    [5680, 343],
    [5686, 341],
    [5692, 344],
    [5698, 342],
    [5703, 342],
] as const;

interface Kilometre {
    /** South-west corner in kilometres. */
    east: number;
    north: number;
    height: number;
    /** Undefined where people have changed the ground too much to rate it. */
    soil: number | undefined;
}

function rhineAt(north: number): number {
    for (const [index, [upper, east]] of RHINE.entries()) {
        const [lower, before] = RHINE[index - 1] ?? [upper, east];
        if (north <= upper)
            return upper === lower ? east : before + ((east - before) * (north - lower)) / (upper - lower);
    }
    return RHINE[RHINE.length - 1]?.[1] ?? 0;
}

function hills({ east, north, height, soil }: Kilometre): Landscape {
    const isNiederberg = height < LIMITS.upland && (north >= NIEDERBERG_NORTH || (soil ?? 0) >= LIMITS.goodSoil);
    if (isNiederberg) return 'N';
    return east >= SAUERLAND.east && north >= SAUERLAND.north ? 'S' : 'O';
}

function lowland({ soil }: Kilometre): Landscape {
    return soil !== undefined && soil < LIMITS.sand ? 'D' : 'R';
}

export function classify(place: Kilometre): Landscape {
    const { east, north, height, soil } = place;
    if (east <= rhineAt(north)) {
        const isBoerde = height > LIMITS.boerde && (soil ?? Infinity) >= LIMITS.boerdeSoil;
        return isBoerde ? 'B' : lowland(place);
    }
    const isHellweg = north >= HELLWEG.north || (north >= HELLWEG.northEast && east >= HELLWEG.fromEast);
    if (isHellweg) return height > LIMITS.hellweg ? 'H' : lowland(place);
    return height < LIMITS.hills ? lowland(place) : hills(place);
}

/** The values of a grid that lie in one square kilometre. */
function cut(values: ArrayLike<number>, width: number, cell: number, column: number, row: number): number[] {
    const size = KILOMETRE / cell;
    return Array.from(
        { length: size * size },
        (_, index) => values[(row * size + Math.floor(index / size)) * width + column * size + (index % size)] ?? 0
    );
}

async function loadRatings(file: string) {
    const { data, info } = await sharp(file).extractChannel('red').raw().toBuffer({ resolveWithObject: true });
    return { data, width: info.width };
}

/** Replaces single cells that nearly all their neighbours disagree with. */
function smooth(rows: readonly Landscape[][]): string[] {
    return rows.map((row, line) =>
        row
            .map((own, column) => {
                const around = [-1, 0, 1].flatMap(step =>
                    (rows[line + step] ?? []).slice(Math.max(0, column - 1), column + 2)
                );
                if (around.length < 9) return own;
                return around.find(one => around.filter(other => other === one).length >= MAJORITY) ?? own;
            })
            .join('')
    );
}

/** The landscape of every square kilometre of the square, row by row from the north-west corner. */
export async function findLandscapes(terrain: Terrain, soilFile: string): Promise<string[]> {
    const ratings = await loadRatings(soilFile);
    const columns = (EXTENT.east - EXTENT.west) / KILOMETRE;
    const rows = (EXTENT.north - EXTENT.south) / KILOMETRE;
    return smooth(
        Array.from({ length: rows }, (_line, row) =>
            Array.from({ length: columns }, (_cell, column) => {
                const rated = cut(ratings.data, ratings.width, SOIL_CELL, column, row).filter(rating => rating > 0);
                return classify({
                    east: EXTENT.west / KILOMETRE + column,
                    north: EXTENT.north / KILOMETRE - row - 1,
                    height: median(cut(terrain.heights, terrain.width, SQUARE.cell, column, row)) ?? 0,
                    soil: rated.length > FEWEST_RATED ? median(rated) : undefined,
                });
            })
        )
    );
}
