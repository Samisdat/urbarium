import { blur2 } from 'd3-array';
import { contours } from 'd3-contour';
import clipping from 'polygon-clipping';

import { calm } from './outline.ts';
import { open, tidy } from './split.ts';

import type { LandUse } from '../landuse.ts';
import type { Bounds } from '@urbarium/grid';
import type { Position } from '@urbarium/scene';

type Ring = Position[];

/** Metres, beyond every coordinate. */
const FAR_AWAY = 1e7;

/** A band along a line, piece by piece. Ways and brooks cut the fields. */
export function bandsOf(line: readonly Position[], reach: number): Ring[] {
    return line.slice(1).map(([bx, by], index) => {
        const [ax, ay] = line[index] ?? [bx, by];
        const length = Math.hypot(bx - ax, by - ay) || 1;
        const [x, y] = [((bx - ax) / length) * reach, ((by - ay) / length) * reach];
        // A little longer than the piece, so bends leave no gap.
        return [
            [ax - x / 2 - y, ay - y / 2 + x],
            [bx + x / 2 - y, by + y / 2 + x],
            [bx + x / 2 + y, by + y / 2 - x],
            [ax - x / 2 + y, ay - y / 2 - x],
        ];
    });
}

/** What is left of a piece of ground. Nobody ploughs around in a ring, so a hole cuts the land in two. */
export function without(ring: Ring, taken: readonly Ring[]): Ring[] {
    const left = clipping.difference([ring.map(tidy)], ...taken.map(other => [other.map(tidy)]));
    return left.flatMap(([outer, hole]) => {
        if (outer === undefined) return [];
        const corners = open(outer);
        if (hole === undefined) return [corners];
        const xs = hole.map(([x]) => x);
        const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
        return [-1, 1].flatMap(side => {
            const half: Ring = [
                [middle, -FAR_AWAY],
                [middle + side * FAR_AWAY, -FAR_AWAY],
                [middle + side * FAR_AWAY, FAR_AWAY],
                [middle, FAR_AWAY],
            ];
            const parts = clipping.intersection([corners], [half]);
            return parts.flatMap(([part]) => (part === undefined ? [] : without(open(part), taken)));
        });
    });
}

/** The estimated ploughland as pieces with straight edges. */
export function ploughland({ uses, columns, rows, cell, west, north }: LandUse, area: Bounds): Ring[] {
    const mask = uses.map((use, index) => {
        const [x, y] = [west + ((index % columns) + 0.5) * cell, north - (Math.floor(index / columns) + 0.5) * cell];
        return Number(use === 'arable' && x > area.west && x < area.east && y > area.south && y < area.north);
    });
    blur2({ data: mask, width: columns, height: rows }, 0.6);
    const [outline] = contours().size([columns, rows]).thresholds([0.5])(mask);
    return (outline?.coordinates ?? []).flatMap(([outer]) => {
        const ring = (outer ?? []).map(([x = 0, y = 0]): Position => [west + x * cell, north - y * cell]);
        const corners = calm(ring, 26);
        return corners.length < 3 ? [] : [corners];
    });
}
