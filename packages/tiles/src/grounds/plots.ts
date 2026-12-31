import { areaOf, turner } from '@urbarium/scene';
import clipping from 'polygon-clipping';

import { open, tidy } from '../furlongs/split.ts';

import type { Position } from '@urbarium/scene';

type Ring = Position[];

const FAR_AWAY = 1e4;

/** The part of a ring on one side of a line across the direction `angle`. */
function side(ring: Ring, angle: number, at: number, sign: 1 | -1): Ring[] {
    const back = turner(-angle);
    const half: Ring = [
        [at, -FAR_AWAY],
        [at + sign * FAR_AWAY, -FAR_AWAY],
        [at + sign * FAR_AWAY, FAR_AWAY],
        [at, FAR_AWAY],
    ];
    // Turned around the first corner, otherwise whole centimetres get lost in the big numbers.
    const [ox, oy] = ring[0] ?? [0, 0];
    const local = ring.map(([x, y]) => tidy([x - ox, y - oy]));
    return clipping
        .intersection([local], [half.map(back).map(tidy)])
        .flatMap(([outer]) => (outer === undefined ? [] : [open(outer).map(([x, y]): Position => [x + ox, y + oy])]));
}

/** The direction in which a ring is longest, in degrees. */
function lengthwise(ring: Ring): number {
    const spread = (angle: number) => {
        const along = ring.map(turner(angle)).map(([u]) => u);
        return Math.max(...along) - Math.min(...along);
    };
    const angles = Array.from({ length: 18 }, (_, index) => index * 10);
    return angles.reduce((best, angle) => (spread(angle) > spread(best) ? angle : best), 0);
}

const sum = (rings: readonly Ring[]) => rings.reduce((total, ring) => total + areaOf(ring), 0);

/** Cuts a wood into plots of the same size, always across its longest side. Neighbours follow each other in the list. */
export function plotsOf(ring: Ring, count: number): Ring[] {
    if (count <= 1) return [ring];
    const angle = lengthwise(ring);
    const [ox, oy] = ring[0] ?? [0, 0];
    const along = ring.map(([x, y]) => turner(angle)([x - ox, y - oy])[0]);
    const first = Math.floor(count / 2);
    let [from, to] = [Math.min(...along), Math.max(...along)];
    for (let step = 0; step < 24; step++) {
        const middle = (from + to) / 2;
        if (sum(side(ring, angle, middle, -1)) < (areaOf(ring) * first) / count) from = middle;
        else to = middle;
    }
    // A bend can leave scraps, they stay with nobody and become part of the high wood.
    const largest = (rings: Ring[]) => rings.toSorted((a, b) => areaOf(b) - areaOf(a)).slice(0, 1);
    return [
        ...largest(side(ring, angle, from, -1)).flatMap(part => plotsOf(part, first)),
        ...largest(side(ring, angle, from, 1)).flatMap(part => plotsOf(part, count - first)),
    ];
}

/** Winters since the cut for each plot. Seven apart, so neighbours differ and the wood becomes a patchwork. */
export const agesOf = (count: number, start: number): number[] =>
    Array.from({ length: count }, (_, index) => (index * 7 + start) % count);
