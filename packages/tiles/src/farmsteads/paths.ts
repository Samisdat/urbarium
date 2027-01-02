import type { Bounds, Point } from '@urbarium/grid';

/** Metres of one cell. */
const CELL = 10;
/** A slope this steep doubles the effort, and twice as steep it is five times as much. */
const STEEP = 0.08;
/** Wet ground and somebody else's corn are walked around where that is not far. */
const WET = 2.5;
const FIELD = 1.6;
/** Wading through a brook is worth this many metres of detour. */
const FORD = 60;

export interface Ground {
    heightAt: (point: Point) => number;
    isWet: (point: Point) => boolean;
    isField: (point: Point) => boolean;
    /** In the water or right beside it. */
    isBrook: (point: Point) => boolean;
}

/** A heap of cells, the cheapest on top. Equal ones come in the order of their number, so nothing depends on chance. */
class Heap {
    private readonly entries: [cost: number, cell: number][] = [];

    private isBefore(a: number, b: number) {
        const [one, two] = [this.entries[a], this.entries[b]];
        if (one === undefined || two === undefined) return one !== undefined;
        return one[0] < two[0] || (one[0] === two[0] && one[1] < two[1]);
    }

    private swap(a: number, b: number) {
        const [one, two] = [this.entries[a], this.entries[b]];
        if (one === undefined || two === undefined) return;
        [this.entries[a], this.entries[b]] = [two, one];
    }

    push(cost: number, cell: number) {
        let at = this.entries.push([cost, cell]) - 1;
        while (at > 0 && this.isBefore(at, (at - 1) >> 1)) {
            this.swap(at, (at - 1) >> 1);
            at = (at - 1) >> 1;
        }
    }

    pop() {
        this.swap(0, this.entries.length - 1);
        const top = this.entries.pop();
        for (let at = 0; ;) {
            const next = this.isBefore(2 * at + 2, 2 * at + 1) ? 2 * at + 2 : 2 * at + 1;
            if (!this.isBefore(next, at)) return top;
            this.swap(at, next);
            at = next;
        }
    }
}

interface Grid {
    columns: number;
    rows: number;
    centre: (cell: number) => Point;
    cellAt: (point: Point) => number | undefined;
}

function gridOf({ west, east, south, north }: Bounds): Grid {
    const [columns, rows] = [Math.ceil((east - west) / CELL), Math.ceil((north - south) / CELL)];
    return {
        columns,
        rows,
        centre: cell => ({
            x: west + ((cell % columns) + 0.5) * CELL,
            y: north - (Math.floor(cell / columns) + 0.5) * CELL,
        }),
        cellAt: ({ x, y }) => {
            const [column, row] = [Math.floor((x - west) / CELL), Math.floor((north - y) / CELL)];
            return column >= 0 && column < columns && row >= 0 && row < rows ? row * columns + column : undefined;
        },
    };
}

/** The cells around one, like the moves of a king. */
function around(cell: number, { columns, rows }: Grid): number[] {
    const [column, row] = [cell % columns, Math.floor(cell / columns)];
    return [-1, 0, 1].flatMap(down =>
        [-1, 0, 1].flatMap(right => {
            const [x, y] = [column + right, row + down];
            const isOther = right !== 0 || down !== 0;
            return isOther && x >= 0 && x < columns && y >= 0 && y < rows ? [y * columns + x] : [];
        })
    );
}

/** Averages each bend with its neighbours. Both ends stay where they are. */
function smooth(points: readonly Point[]): Point[] {
    let line = [...points];
    for (let round = 0; round < 3; round++) {
        line = line.map((point, index) => {
            const [before, after] = [line[index - 1], line[index + 1]];
            if (before === undefined || after === undefined) return point;
            return { x: (before.x + 2 * point.x + after.x) / 4, y: (before.y + 2 * point.y + after.y) / 4 };
        });
    }
    return line.filter((_, index) => index % 3 === 0 || index === line.length - 1);
}

export interface Yard extends Point {
    /** Metres around the middle in which nobody else's path may run. */
    reach: number;
}

export interface Path {
    /** From the farm to the way it joins. */
    points: Point[];
    /** Where it starts, as an index into the farms. */
    farm: number;
}

/**
 * Connects every farm with the ways there are, the nearest first. Each new path is a way for the next farm, so they come
 * together like on old maps and do not all run to the road side by side.
 */
export function connect(
    farms: readonly Yard[],
    ways: readonly (readonly Point[])[],
    area: Bounds,
    ground: Ground
): { paths: Path[]; lost: number[] } {
    const grid = gridOf(area);
    const count = grid.columns * grid.rows;
    const centres = Array.from({ length: count }, (_, cell) => grid.centre(cell));
    const heights = centres.map(ground.heightAt);
    const isBrook = centres.map(ground.isBrook);
    const effort = centres.map(point => (ground.isWet(point) ? WET : ground.isField(point) ? FIELD : 1));
    const yards = centres.map(({ x, y }) => farms.findIndex(farm => Math.hypot(x - farm.x, y - farm.y) < farm.reach));
    const isWay = new Uint8Array(count);
    const mark = (line: readonly Point[], isRoad: boolean) => {
        for (const [index, to] of line.entries()) {
            const from = line[index - 1] ?? to;
            const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (CELL / 2)));
            for (let step = 0; step <= steps; step++) {
                const share = step / steps;
                const cell = grid.cellAt({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share });
                // A neighbour joins in front of the gate and not in the middle of the yard.
                if (cell !== undefined && (isRoad || yards[cell] === -1)) isWay[cell] = 1;
            }
        }
    };
    for (const way of ways) mark(way, true);

    const isOpen = (cell: number, own: number) => {
        const yard = yards[cell] ?? -1;
        return yard === -1 || yard === own || isWay[cell] === 1;
    };
    /** What it costs to go from one cell to the one beside it. */
    const step = (cell: number, next: number) => {
        const [here, there] = [grid.centre(cell), grid.centre(next)];
        const metres = Math.hypot(there.x - here.x, there.y - here.y);
        const slope = Math.abs((heights[next] ?? 0) - (heights[cell] ?? 0)) / metres;
        return metres * (1 + (slope / STEEP) ** 2) * (effort[next] ?? 1) + (isBrook[next] === true ? FORD : 0);
    };

    /** The cheapest way from a farm to any way there is, or undefined. */
    const search = (start: number, own: number): { cost: number; cells: number[] } | undefined => {
        const costs = new Float64Array(count).fill(Infinity);
        const from = new Int32Array(count).fill(-1);
        const heap = new Heap();
        costs[start] = 0;
        heap.push(0, start);
        for (let top = heap.pop(); top !== undefined; top = heap.pop()) {
            const [cost, cell] = top;
            if (cost > (costs[cell] ?? 0)) continue;
            if (isWay[cell] === 1) {
                const cells = [cell];
                for (let at = from[cell] ?? -1; at >= 0; at = from[at] ?? -1) cells.push(at);
                return { cost, cells: cells.toReversed() };
            }
            for (const next of around(cell, grid)) {
                if (!isOpen(next, own)) continue;
                const sum = cost + step(cell, next);
                if (sum >= (costs[next] ?? Infinity)) continue;
                costs[next] = sum;
                from[next] = cell;
                heap.push(sum, next);
            }
        }
        return undefined;
    };

    const paths: Path[] = [];
    const lost: number[] = [];
    const open = new Set(farms.keys());
    while (open.size > 0) {
        let best: { farm: number; cost: number; cells: number[] } | undefined;
        for (const farm of open) {
            const start = grid.cellAt(farms[farm] ?? { x: NaN, y: NaN });
            const found = start === undefined ? undefined : search(start, farm);
            if (found === undefined) {
                lost.push(farm);
                open.delete(farm);
            } else if (best === undefined || found.cost < best.cost) best = { farm, ...found };
        }
        if (best === undefined) break;
        const { farm, cells } = best;
        const home = farms[farm];
        const points = smooth([...(home === undefined ? [] : [home]), ...cells.slice(1).map(grid.centre)]);
        paths.push({ farm, points });
        mark(points, false);
        open.delete(farm);
    }
    return { paths, lost };
}
