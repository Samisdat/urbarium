import { blur2 } from 'd3-array';
import { contours } from 'd3-contour';
import clipping from 'polygon-clipping';

import { calm } from '../furlongs/outline.ts';
import { open, tidy } from '../furlongs/split.ts';

import type { Use } from '../evidence.ts';
import type { LandUse } from '../landuse.ts';
import type { Bounds } from '@urbarium/grid';
import type { Position } from '@urbarium/scene';

type Rings = Position[][];

/** Metres by which an outline may leave the cells of the estimate. */
const TOLERANCE = 7;

/** The estimated land of one use as pieces with an outline and holes, without what is already taken. */
export function outlinesOf(land: LandUse, use: Use, area: Bounds, taken: readonly Position[][]): Rings[] {
    const { cell } = land;
    const [columns, rows] = [Math.ceil((area.east - area.west) / cell), Math.ceil((area.north - area.south) / cell)];
    // Starts where a cell starts, and goes on like the last cell where the estimate ends.
    const [left, top] = [Math.floor((area.west - land.west) / cell), Math.floor((land.north - area.north) / cell)];
    const [west, north] = [land.west + left * cell, land.north - top * cell];
    const within = (value: number, count: number) => Math.min(count - 1, Math.max(0, value));
    const mask = Array.from({ length: columns * rows }, (_, index) => {
        const column = within(left + (index % columns), land.columns);
        const row = within(top + Math.floor(index / columns), land.rows);
        return Number(land.uses[row * land.columns + column] === use);
    });
    blur2({ data: mask, width: columns, height: rows }, 0.55);
    const [outline] = contours().size([columns, rows]).thresholds([0.5])(mask);
    const pieces = (outline?.coordinates ?? []).flatMap(rings => {
        const [outer, ...holes] = rings.map(ring =>
            calm(
                ring.slice(0, -1).map(([x = 0, y = 0]): Position => tidy([west + x * cell, north - y * cell])),
                TOLERANCE
            )
        );
        return outer === undefined || outer.length < 3 ? [] : [[outer, ...holes.filter(({ length }) => length > 2)]];
    });
    if (pieces.length === 0) return [];
    return clipping.difference(pieces, ...taken.map(ring => [ring.map(tidy)])).map(rings => rings.map(open));
}
