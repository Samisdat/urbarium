const round = (value: number) => Math.round(value * 10) / 10;

/** A smooth SVG path through all points (Catmull-Rom). */
export function smoothPath(points: readonly { x: number; y: number }[]): string {
    const [first] = points;
    if (first === undefined) return '';
    let path = `M${round(first.x)} ${round(first.y)}`;
    for (const [index, from] of points.entries()) {
        const to = points[index + 1];
        if (to === undefined) break;
        const before = points[index - 1] ?? from;
        const after = points[index + 2] ?? to;
        const start = { x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6 };
        const end = { x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6 };
        path += `C${[start.x, start.y, end.x, end.y, to.x, to.y].map(round).join(' ')}`;
    }
    return path;
}
