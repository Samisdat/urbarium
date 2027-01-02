import { areaOf, stripsOf, turner } from '@urbarium/scene';
import clipping from 'polygon-clipping';

import { calm } from './outline.ts';

import type { Position } from '@urbarium/scene';

/** What a team manages, worked out with the ploughing simulation (step 18). */
export const PLOUGH = {
    /** Metres across a strip. */
    strip: 17,
    /** Furrows longer than this are cut in two. */
    longest: 300,
    /** Shorter ones cost too much turning. */
    shortest: 90,
    /** Strips in one bundle. */
    most: 13,
    /** Square metres. Less is not worth a bundle and stays grass. */
    smallest: 5000,
    /** What has more corners than this is a scrap between ways and slopes, and stays grass as well. */
    corners: 12,
} as const;

type Ring = Position[];
type Box = readonly [from: number, to: number];

const span = (values: readonly number[]): Box => [Math.min(...values), Math.max(...values)];
const modulo = (degrees: number) => ((degrees % 180) + 180) % 180;
/** Degrees between two directions, at most 90. */
export const between = (a: number, b: number) => Math.min(modulo(a - b), 180 - modulo(a - b));

/** The parts of a ring inside a box that is turned like the furrows. */
function cut(ring: Ring, angle: number, [u0, u1]: Box, [v0, v1]: Box): Ring[] {
    const back = turner(-angle);
    const box = [back([u0, v0]), back([u1, v0]), back([u1, v1]), back([u0, v1])].map(tidy);
    return clipping.intersection([ring], [box]).flatMap(([outer]) => (outer === undefined ? [] : [open(outer)]));
}

/** Whole centimetres. The library stumbles over corners that differ only in the last digit. */
export const tidy = ([x, y]: readonly [number, number]): Position => [
    Math.round(x * 100) / 100,
    Math.round(y * 100) / 100,
];

/** Without the repeated last corner. */
export const open = (ring: readonly (readonly [number, number])[]): Ring => ring.slice(0, -1).map(tidy);

/** The directions of the longest sides, the longest first. Bundles lie along ways, hedges and meadows. */
function sidesOf(ring: Ring): number[] {
    return ring
        .map(([x, y], index) => {
            const [nx, ny] = ring[(index + 1) % ring.length] ?? [x, y];
            return {
                length: Math.hypot(nx - x, ny - y),
                angle: modulo((Math.atan2(ny - y, nx - x) * 180) / Math.PI),
            };
        })
        .toSorted((a, b) => b.length - a.length)
        .slice(0, 3)
        .map(({ angle }) => angle);
}

export interface Bundle {
    corners: Ring;
    angle: number;
    strips: number;
}

const slices = ([from, to]: Box, count: number): Box[] =>
    Array.from({ length: count }, (_, index) => [
        from + ((to - from) * index) / count,
        from + ((to - from) * (index + 1)) / count,
    ]);

type Slope = (ring: Ring) => { angle: number; steep: number };

function divideAlong(ring: Ring, angle: number, slope: Slope): Bundle[] {
    const turned = ring.map(turner(angle));
    const [along, across] = [span(turned.map(([u]) => u)), span(turned.map(([, v]) => v))];
    const lengths = Math.ceil((along[1] - along[0]) / PLOUGH.longest);
    if (lengths > 1) {
        // Each half looks for its own direction again, so the land becomes a patchwork.
        return slices(along, lengths).flatMap(part =>
            cut(ring, angle, part, across).flatMap(piece => divide(piece, slope))
        );
    }
    const widths = Math.ceil((across[1] - across[0]) / (PLOUGH.strip * PLOUGH.most));
    return (
        slices(across, widths)
            .flatMap(part => cut(ring, angle, along, part))
            // Bends that a plough does not notice
            .map(corners => calm(corners, 2))
            .filter(corners => corners.length <= PLOUGH.corners)
            .flatMap(corners => {
                const { width } = stripsOf({ corners, angle, strips: 1 });
                const isWorthIt = areaOf(corners) >= PLOUGH.smallest && areaOf(corners) / width >= PLOUGH.shortest;
                return isWorthIt ? [{ corners, angle, strips: Math.max(1, Math.round(width / PLOUGH.strip)) }] : [];
            })
    );
}

/**
 * Divides a piece of ground into bundles of strips. All cuts are straight, so no strip reaches into the land next to it.
 * `slope` gives the direction of the contour line and how steep it is.
 */
export function divide(ring: Ring, slope: Slope): Bundle[] {
    const { angle: contour, steep } = slope(ring);
    const sides = sidesOf(ring);
    // On a hillside the furrow follows the slope, elsewhere the edge of the field.
    const along = sides.filter(side => steep <= 0.06 || between(side, contour) <= 35);
    let best: Bundle[] = [];
    let most = 0;
    for (const angle of [...along, contour, ...sides]) {
        const bundles = divideAlong(ring, angle, slope);
        const kept = bundles.reduce((sum, { corners }) => sum + areaOf(corners), 0);
        // The first direction wins, unless another one uses clearly more of the land.
        if (kept > most * 1.05) [best, most] = [bundles, kept];
    }
    return best;
}
