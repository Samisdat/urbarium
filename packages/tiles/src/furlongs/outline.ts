import type { Position } from '@urbarium/scene';

type Ring = Position[];

function distance([x, y]: Position, [ax, ay]: Position, [bx, by]: Position): number {
    const square = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const along = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / square));
    return Math.hypot(x - ax - along * (bx - ax), y - ay - along * (by - ay));
}

/** Keeps the corners that matter. What remains are long straight edges, the ones a hedge would follow. */
function straighten(points: Ring, tolerance: number): Ring {
    const [first, last] = [points[0], points.at(-1)];
    if (first === undefined || last === undefined || points.length < 3) return points;
    let furthest = { index: 0, away: 0 };
    for (const [index, point] of points.entries()) {
        const away = distance(point, first, last);
        if (away > furthest.away) furthest = { index, away };
    }
    if (furthest.away <= tolerance) return [first, last];
    return [
        ...straighten(points.slice(0, furthest.index + 1), tolerance).slice(0, -1),
        ...straighten(points.slice(furthest.index), tolerance),
    ];
}

/** The same for a closed ring. It is cut in two, otherwise nothing lies away from the line between first and last. */
export function calm(ring: Ring, tolerance: number): Ring {
    const [start = [0, 0]] = ring;
    const away = ring.map(([x, y]) => Math.hypot(x - start[0], y - start[1]));
    const half = away.indexOf(Math.max(...away));
    const [one, other] = [ring.slice(0, half + 1), [...ring.slice(half), start]];
    return [...straighten(one, tolerance).slice(0, -1), ...straighten(other, tolerance).slice(0, -1)];
}
