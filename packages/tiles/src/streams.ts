import { METHOD, STEP } from './brooks.ts';
import { isNear, toLines } from './geometry.ts';
import { dense } from './landuse.ts';

import type { Dataset } from '@urbarium/data';
import type { Bounds, Point } from '@urbarium/grid';

/** A square grid of heights and valley floors, row by row from the north-west corner. */
export interface Relief {
    heights: Float64Array;
    /** 1 where the soil map shows a valley floor, soil that brooks and groundwater made. */
    valleys: Uint8Array;
    columns: number;
    cell: number;
    west: number;
    north: number;
}

/** How much deeper valley floors are made, in metres. It keeps the water in its valley where the heights are vague. */
const CARVED = 3;
/** A brook begins on a valley floor once so many square kilometres drain into it. */
const SOURCE_AREA = 0.15;
/** Shorter branches are left out, they say more about the grid than about water. */
const SHORTEST = 400;
/** Closer to a known river than this, a calculated brook is the same water. */
const SAME_WATER = 80;
/** Cells on each side over which the steps of the grid are smoothed, and how far a bend may move in metres. */
const SMOOTH = 3;
const TOLERANCE = 9;

/** The smallest entry first. Entries with the same key keep their order, so the result never depends on chance. */
class Queue {
    private readonly entries: { key: number; order: number; cell: number }[] = [];
    private count = 0;

    private isBefore(a: number, b: number): boolean {
        const [first, second] = [this.entries[a], this.entries[b]];
        if (first === undefined || second === undefined) return first !== undefined;
        return first.key < second.key || (first.key === second.key && first.order < second.order);
    }

    private swap(a: number, b: number) {
        const [first, second] = [this.entries[a], this.entries[b]];
        if (first === undefined || second === undefined) return;
        this.entries[a] = second;
        this.entries[b] = first;
    }

    push(key: number, cell: number) {
        let at = this.entries.push({ key, order: this.count++, cell }) - 1;
        while (at > 0) {
            const parent = (at - 1) >> 1;
            if (!this.isBefore(at, parent)) return;
            this.swap(at, parent);
            at = parent;
        }
    }

    pop(): { key: number; cell: number } | undefined {
        this.swap(0, this.entries.length - 1);
        const smallest = this.entries.pop();
        for (let at = 0; ;) {
            const [left, right] = [2 * at + 1, 2 * at + 2];
            const next = this.isBefore(right, left) ? right : left;
            if (!this.isBefore(next, at)) return smallest;
            this.swap(at, next);
            at = next;
        }
    }
}

/** The up to eight cells around one, with their distance in cells. */
function around(cell: number, columns: number, rows: number) {
    const column = cell % columns;
    const row = Math.floor(cell / columns);
    const cells: { cell: number; distance: number }[] = [];
    for (let y = Math.max(0, row - 1); y <= Math.min(rows - 1, row + 1); y++) {
        for (let x = Math.max(0, column - 1); x <= Math.min(columns - 1, column + 1); x++) {
            const other = y * columns + x;
            if (other !== cell) cells.push({ cell: other, distance: Math.hypot(x - column, y - row) });
        }
    }
    return cells;
}

const isAtEdge = (cell: number, columns: number, rows: number) =>
    cell % columns === 0 || cell % columns === columns - 1 || cell < columns || cell >= columns * (rows - 1);

/** Rises like a flood from the edge. Hollows fill up and drain over their lowest rim. */
function flood(heights: Float64Array, columns: number): { to: Int32Array; upstream: Int32Array } {
    const rows = heights.length / columns;
    const to = new Int32Array(heights.length).fill(-1);
    const upstream = new Int32Array(heights.length);
    const isSeen = new Uint8Array(heights.length);
    const queue = new Queue();
    for (const [cell, height] of heights.entries()) {
        if (!isAtEdge(cell, columns, rows)) continue;
        isSeen[cell] = 1;
        queue.push(height, cell);
    }
    let count = 0;
    for (let lowest = queue.pop(); lowest !== undefined; lowest = queue.pop()) {
        upstream[count++] = lowest.cell;
        for (const { cell } of around(lowest.cell, columns, rows)) {
            if (isSeen[cell] === 1) continue;
            isSeen[cell] = 1;
            to[cell] = lowest.cell;
            queue.push(Math.max(lowest.key, heights[cell] ?? 0), cell);
        }
    }
    return { to, upstream };
}

/** Where the water of every cell goes, -1 at the edge, and all cells in an order that runs upstream. */
export function drain(heights: Float64Array, columns: number): { to: Int32Array; upstream: Int32Array } {
    const rows = heights.length / columns;
    const { to, upstream } = flood(heights, columns);
    const rank = new Int32Array(heights.length);
    for (const [index, cell] of upstream.entries()) rank[cell] = index;

    // Outside of hollows the water takes the steepest way.
    for (const [cell, height] of heights.entries()) {
        if (to[cell] === -1) continue;
        let steepest = 0;
        for (const other of around(cell, columns, rows)) {
            const fall = (height - (heights[other.cell] ?? 0)) / other.distance;
            if (fall <= steepest || (rank[other.cell] ?? 0) >= (rank[cell] ?? 0)) continue;
            steepest = fall;
            to[cell] = other.cell;
        }
    }
    return { to, upstream };
}

/** Leaves out bends that lie closer than `tolerance` to the line without them (Douglas and Peucker). */
function simplify(points: readonly Point[], tolerance: number): Point[] {
    const [first, last] = [points[0], points.at(-1)];
    if (first === undefined || last === undefined || points.length < 3) return [...points];
    let furthest = { index: 0, distance: 0 };
    for (const [index, point] of points.entries()) {
        const distance = toLines(point, [[first, last]]);
        if (distance > furthest.distance) furthest = { index, distance };
    }
    if (furthest.distance <= tolerance) return [first, last];
    return [
        ...simplify(points.slice(0, furthest.index + 1), tolerance).slice(0, -1),
        ...simplify(points.slice(furthest.index), tolerance),
    ];
}

/** Means over the neighbours take the steps of the grid out of a line. Both ends stay where they are. */
const smooth = (points: readonly Point[]): Point[] =>
    points.map((_, index) => {
        const reach = Math.min(SMOOTH, index, points.length - 1 - index);
        const near = points.slice(index - reach, index + reach + 1);
        return {
            x: near.reduce((sum, { x }) => sum + x, 0) / near.length,
            y: near.reduce((sum, { y }) => sum + y, 0) / near.length,
        };
    });

const lengthOf = (points: readonly Point[]) =>
    points.reduce((sum, { x, y }, index) => {
        const last = points[index - 1];
        return last === undefined ? sum : sum + Math.hypot(x - last.x, y - last.y);
    }, 0);

const nearestOn = (point: Point, lines: readonly (readonly Point[])[]): Point | undefined =>
    lines
        .flat()
        .toSorted((a, b) => Math.hypot(a.x - point.x, a.y - point.y) - Math.hypot(b.x - point.x, b.y - point.y))[0];

type Waters = Pick<Dataset, 'lines' | 'fixes'>;

/** Brooks that this calculation made, also where a person has corrected the course since. */
export function isComputed({ id, kind, course }: Dataset['lines'][number], fixes: Dataset['fixes']): boolean {
    return kind === 'bach' && (course.method === METHOD || fixes.some(fix => fix.step === STEP && fix.id === id));
}

/** Rivers and brooks near Düssel that do not come from this calculation, with a point every few metres. */
export const knownWaters = ({ lines, fixes }: Waters): Point[][] =>
    lines
        .filter(
            line => (line.kind === 'fluss' || line.kind === 'bach') && isNear(line.points) && !isComputed(line, fixes)
        )
        .map(({ points }) => dense(points));

/** The cells that carry a brook: valley floors with enough water, and everything downstream of them. */
export function wateredCells({ heights, valleys, columns, cell }: Relief) {
    const carved = heights.map((height, index) => height - CARVED * (valleys[index] ?? 0));
    const { to, upstream } = drain(carved, columns);
    const area = new Float64Array(heights.length).fill((cell / 1000) ** 2);
    const isWatered = new Uint8Array(heights.length);
    for (let index = upstream.length - 1; index >= 0; index--) {
        const from = upstream[index] ?? 0;
        const next = to[from] ?? -1;
        if ((area[from] ?? 0) >= SOURCE_AREA && valleys[from] === 1) isWatered[from] = 1;
        if (next === -1) continue;
        area[next] = (area[next] ?? 0) + (area[from] ?? 0);
        if (isWatered[from] === 1) isWatered[next] = 1;
    }
    return { to, upstream, area, isWatered };
}

/** For every cell of `cells` the neighbour upstream that brings most water, or -1. */
function mainBranches(cells: Uint8Array, { to, upstream, area }: ReturnType<typeof wateredCells>): Int32Array {
    const main = new Int32Array(cells.length).fill(-1);
    for (const from of upstream) {
        const next = to[from] ?? -1;
        if (cells[from] === 0 || next === -1 || cells[next] === 0) continue;
        const rival = main[next] ?? -1;
        if (rival === -1 || (area[from] ?? 0) > (area[rival] ?? 0)) main[next] = from;
    }
    return main;
}

/**
 * Calculates brooks from heights and valley floors, from the source down to the next water. `known` are rivers and
 * brooks that are already drawn, given with a point every few metres. They are not drawn a second time.
 */
export function findBrooks(relief: Relief, known: readonly (readonly Point[])[], within: Bounds): Point[][] {
    const { columns, cell, west, north } = relief;
    const water = wateredCells(relief);
    const pointOf = (index: number): Point => ({
        x: west + ((index % columns) + 0.5) * cell,
        y: north - (Math.floor(index / columns) + 0.5) * cell,
    });
    const isInside = ({ x, y }: Point) => x > within.west && x < within.east && y > within.south && y < within.north;
    const isNew = Uint8Array.from(water.isWatered, (watered, index) => {
        if (watered === 0) return 0;
        const point = pointOf(index);
        return Number(isInside(point) && toLines(point, known) > SAME_WATER);
    });

    // The branch with most water keeps the name of the brook, the others flow into it.
    const main = mainBranches(isNew, water);
    const courseTo = (mouth: number): Point[] => {
        const course: Point[] = [];
        for (let at = mouth; at !== -1; at = main[at] ?? -1) course.unshift(pointOf(at));
        const next = water.to[mouth] ?? -1;
        if (next === -1 || !isInside(pointOf(next))) return course;
        const end = isNew[next] === 1 ? pointOf(next) : nearestOn(pointOf(next), known);
        return end === undefined ? course : [...course, end];
    };
    const isMouth = (index: number) => {
        const next = water.to[index] ?? -1;
        return isNew[index] === 1 && (next === -1 || isNew[next] === 0 || main[next] !== index);
    };
    return [...water.upstream]
        .filter(isMouth)
        .map(courseTo)
        .filter(course => lengthOf(course) >= SHORTEST)
        .map(course => simplify(smooth(course), TOLERANCE));
}
