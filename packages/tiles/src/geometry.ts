import { COVERAGE } from '@urbarium/grid';

import type { Point } from '@urbarium/grid';

/** Lines further away than this have no effect on the tiles, neither on the meadows nor on the use of the land. */
const NEAR = 2000;

export const isNear = (points: readonly (readonly [number, number])[]): boolean =>
    points.some(
        ([east, north]) =>
            east > COVERAGE.west - NEAR &&
            east < COVERAGE.east + NEAR &&
            north > COVERAGE.south - NEAR &&
            north < COVERAGE.north + NEAR
    );

export function inside(point: Point, ring: readonly Point[]): boolean {
    let result = false;
    for (const [index, a] of ring.entries()) {
        const b = ring.at(index - 1) ?? a;
        const crosses = a.y > point.y !== b.y > point.y;
        if (crosses && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) result = !result;
    }
    return result;
}

function toSegment(point: Point, a: Point, b: Point): number {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const share = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1);
    const t = Math.min(1, Math.max(0, share));
    return Math.hypot(a.x + t * dx - point.x, a.y + t * dy - point.y);
}

/** Distance to the nearest of several lines. */
export function toLines(point: Point, lines: readonly (readonly Point[])[]): number {
    let nearest = Infinity;
    for (const line of lines) {
        for (const [index, b] of line.entries()) {
            const a = line[index - 1];
            if (a !== undefined) nearest = Math.min(nearest, toSegment(point, a, b));
        }
    }
    return nearest;
}

export const toPoints = (point: Point, others: readonly Point[]) =>
    Math.min(Infinity, ...others.map(other => Math.hypot(other.x - point.x, other.y - point.y)));
