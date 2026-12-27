export interface Point {
    x: number;
    y: number;
}

const round = (value: number) => Math.round(value * 10) / 10;

function curve(before: Point, from: Point, to: Point, after: Point): string {
    const start = { x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6 };
    const end = { x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6 };
    return `C${[start.x, start.y, end.x, end.y, to.x, to.y].map(round).join(' ')}`;
}

/** A smooth SVG path through all points (Catmull-Rom). */
export function smoothPath(points: readonly Point[]): string {
    const [first] = points;
    if (first === undefined) return '';
    let path = `M${round(first.x)} ${round(first.y)}`;
    for (const [index, from] of points.entries()) {
        const to = points[index + 1];
        if (to === undefined) break;
        path += curve(points[index - 1] ?? from, from, to, points[index + 2] ?? to);
    }
    return path;
}

/** The same for a closed shape. The first point must not be repeated at the end. */
export function closedPath(points: readonly Point[]): string {
    const [first] = points;
    if (first === undefined) return '';
    const at = (index: number) => points[(index + points.length) % points.length] ?? first;
    const curves = points.map((from, index) => curve(at(index - 1), from, at(index + 1), at(index + 2)));
    return `M${round(first.x)} ${round(first.y)}${curves.join('')}Z`;
}
