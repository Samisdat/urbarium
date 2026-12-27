import { closedPath, resolutionOf, smoothPath } from '@urbarium/grid';
import { blur2 } from 'd3-array';
import { contours } from 'd3-contour';

import { INK, satin } from './embroidery/index.ts';

import type { Terrain } from './heights.ts';
import type { LandUse } from './landuse.ts';
import type { Point } from '@urbarium/grid';

export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}

/** Metres between two contour lines, and which of them are stitched stronger. */
const CONTOURS: Record<number, { step: number; strong: number }> = {
    3: { step: 20, strong: 40 },
    4: { step: 10, strong: 40 },
    5: { step: 5, strong: 20 },
    6: { step: 5, strong: 20 },
};
/** Metres, above every hill of the square. */
const HIGHEST = 520;
const SHORTEST_CONTOUR = 170;
const CONTOUR_BEND = 26;

/** Woods smaller than this many tile pixels across are left out. */
const SMALLEST_WOOD = 60;

/** Drops points that are closer than `distance` to the one before. */
function spaced(points: readonly Point[], distance: number): Point[] {
    const kept: Point[] = [];
    for (const point of points) {
        const last = kept.at(-1);
        if (last === undefined || Math.hypot(point.x - last.x, point.y - last.y) > distance) kept.push(point);
    }
    return kept;
}

/** A part of the drawing that is made once per level and used by every block it touches. */
export interface Piece {
    svg: string;
    box: Box;
}

export function boxOf(points: readonly Point[]): Box {
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const { x, y } of points) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
    }
    return { left, top, width: right - left, height: bottom - top };
}

export const touches = (a: Box, b: Box) =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

export type ToPixel = (position: readonly [number, number]) => Point;

/** Bends per piece of a contour line. Long lines cross the whole square, and every block only needs its part. */
const LONGEST_PIECE = 60;

/** Cuts a closed line into open ones that share their ends. The cuts do not depend on the block, so stitches meet. */
function piecesOf(ring: readonly Point[]): { d: string; box: Box }[] {
    const closed = [...ring, ...ring.slice(0, 1)];
    return Array.from({ length: Math.ceil(ring.length / LONGEST_PIECE) }, (_, index) => {
        const points = closed.slice(index * LONGEST_PIECE, (index + 1) * LONGEST_PIECE + 1);
        return { d: smoothPath(points), box: boxOf(points) };
    });
}

export function contourPieces(terrain: Terrain, level: number, toPixel: ToPixel, isWhole: boolean): Piece[] {
    const interval = CONTOURS[level];
    if (interval === undefined) return [];
    const { step, strong } = interval;
    const softened = { data: [...terrain.heights], width: terrain.width, height: terrain.height };
    blur2(softened, terrain.softness + resolutionOf(level) / 2);
    const steps = Array.from({ length: Math.ceil(HIGHEST / step) }, (_, index) => index * step);

    return contours()
        .size([terrain.width, terrain.height])
        .thresholds(steps)(softened.data)
        .flatMap(({ value, coordinates }) =>
            coordinates.flat().flatMap(ring => {
                const points = ring.map(([column = 0, row = 0]) => toPixel(terrain.positionOf(column, row)));
                const bend = spaced(points, CONTOUR_BEND);
                if (bend.length * CONTOUR_BEND < SHORTEST_CONTOUR) return [];
                const [width, dash, opacity] = value % strong === 0 ? [3.2, '11 3', 0.85] : [2, '7.5 5', 0.62];
                const parts = isWhole ? [{ d: closedPath(bend), box: boxOf(bend) }] : piecesOf(bend);
                return parts.map(({ d, box }) => ({
                    svg: `<path d="${d}" fill="none" stroke="var(--ink-ochre)" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" opacity="${opacity}"/>`,
                    box,
                }));
            })
        );
}

export const grow = ({ left, top, width, height }: Box, by: number): Box => ({
    left: left - by,
    top: top - by,
    width: width + 2 * by,
    height: height + 2 * by,
});

export function woodPieces({ uses, columns, rows, cell, west, north }: LandUse, toPixel: ToPixel): Piece[] {
    const mask = { data: uses.map(use => Number(use === 'wood')), width: columns, height: rows };
    blur2(mask, 1);
    const [outline] = contours().size([columns, rows]).thresholds([0.5])(mask.data);
    if (outline === undefined) return [];
    return outline.coordinates
        .map(polygon =>
            polygon.map(ring => {
                const points = ring.map(([column = 0, row = 0]) => toPixel([west + column * cell, north - row * cell]));
                return spaced(points, CONTOUR_BEND);
            })
        )
        .map(rings => ({ rings, box: boxOf(rings[0] ?? []) }))
        .filter(({ box }) => box.width > SMALLEST_WOOD)
        .map(({ rings, box }) => {
            const d = rings
                .filter(ring => ring.length > 4)
                .map(closedPath)
                .join('');
            return {
                svg: `<path d="${d}" fill="${satin('verdigris')}" fill-rule="evenodd" stroke="${INK}" stroke-width="4" stroke-dasharray="10 2" stroke-linecap="round"/>`,
                box,
            };
        });
}
