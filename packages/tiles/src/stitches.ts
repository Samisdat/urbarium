import { COVERAGE, resolutionOf, TILE_SIZE, tileBounds } from '@urbarium/grid';

import { noise } from './random.ts';

import type { Terrain } from './heights.ts';
import type { TileId } from '@urbarium/grid';

export type Yarn = 'weld' | 'ochre' | 'verdigris' | 'woad';

export interface Stitch {
    x: number;
    y: number;
    dx: number;
    dy: number;
    width: number;
    yarn: Yarn;
}

/** Distance between two stitches in pixels. Divides TILE_SIZE, so the pattern continues across tiles. */
const CELL = 8;
const MARGIN_CELLS = 4;
/** Slopes flatter than this stay bare linen. */
const FLAT = 0.025;
const STEEP = 0.22;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Light comes from the north-west, as on every engraved map. */
function yarnFor(light: number, steepness: number, chance: number): Yarn {
    if (light > 0.15) return chance < 0.55 ? 'ochre' : 'weld';
    if (light < -0.15) return steepness > 0.45 && chance < 0.4 ? 'woad' : 'verdigris';
    return chance < 0.5 ? 'weld' : 'verdigris';
}

/** Thins the stitches out towards the edge, like embroidery that is still in progress. */
function edgeDensity(east: number, north: number): number {
    const distance = Math.min(
        east - COVERAGE.west,
        COVERAGE.east - east,
        north - COVERAGE.south,
        COVERAGE.north - north
    );
    return clamp(distance / 220);
}

/** Slope hachures: every stitch runs downhill, steeper slopes get more, longer and thicker ones. */
export function stitchesFor(tile: TileId, terrain: Terrain): Stitch[] {
    const { west, north } = tileBounds(tile);
    const resolution = resolutionOf(tile.level);
    const cells = TILE_SIZE / CELL;
    const radius = Math.max(16, resolution * CELL);
    const stitches: Stitch[] = [];

    for (let row = -MARGIN_CELLS; row < cells + MARGIN_CELLS; row++) {
        for (let column = -MARGIN_CELLS; column < cells + MARGIN_CELLS; column++) {
            const cellX = tile.column * cells + column;
            const cellY = tile.row * cells + row;
            const random = (index: number) => noise(cellX, cellY, tile.level * 16 + index);

            const x = (column + random(0)) * CELL;
            const y = (row + random(1)) * CELL;
            const slope = terrain.gradient(west + x * resolution, north - y * resolution, radius);
            const steep = Math.hypot(slope.east, slope.north);
            const steepness = clamp((steep - FLAT) / (STEEP - FLAT));
            const density =
                (0.12 + 0.88 * Math.sqrt(steepness)) * edgeDensity(west + x * resolution, north - y * resolution);
            if (steep < FLAT || random(2) > density) continue;

            // Screen y points south, the gradient points uphill.
            const downX = -slope.east / steep;
            const downY = slope.north / steep;
            const turn = (random(3) - 0.5) * 0.5;
            const length = 7 + 11 * steepness + 4 * random(4);
            const light = (downX + downY) * -Math.SQRT1_2;
            stitches.push({
                x,
                y,
                dx: (downX * Math.cos(turn) - downY * Math.sin(turn)) * length,
                dy: (downX * Math.sin(turn) + downY * Math.cos(turn)) * length,
                width: 1.5 + 1.1 * steepness,
                yarn: yarnFor(light, steepness, random(5)),
            });
        }
    }
    return stitches;
}
