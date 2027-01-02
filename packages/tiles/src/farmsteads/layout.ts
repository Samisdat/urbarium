import { areaOf } from '@urbarium/scene';
import { drawFarm } from '@urbarium/scene/load';
import { blur2 } from 'd3-array';
import { contours } from 'd3-contour';

import { bandsOf, without } from '../furlongs/ground.ts';
import { calm } from '../furlongs/outline.ts';
import { divide } from '../furlongs/split.ts';
import { toLines } from '../geometry.ts';

import type { Bundle } from '../furlongs/split.ts';
import type { Path } from './paths.ts';
import type { Plot } from './place.ts';
import type { Point } from '@urbarium/grid';
import type { Part, Position, Rank, Thing } from '@urbarium/scene';

type Ring = Position[];

type Spot = readonly [u: number, v: number];

/** From the gap in the fence of each template to its yard, past everything that stands there. Metres right and up. */
const ENTRY: Record<Exclude<Rank, 'fronhof'>, readonly [gate: Spot, ...inside: Spot[]]> = {
    koetter: [
        [2, -8.5],
        [2, -4.5],
    ],
    bauer: [
        [4, -13.5],
        [5.5, -10.5],
        [5.5, -4.5],
    ],
    'grosser-bauer': [
        [3.2, -19.3],
        [-0.6, -12],
        [-0.6, -4],
    ],
};
/** Metres from the middle that no field may touch. */
const YARD: Record<Exclude<Rank, 'fronhof'>, number> = { koetter: 14, bauer: 21, 'grosser-bauer': 30 };
/** Metres of straight way before the gate. */
const APPROACH = 9;

/** Nobody else's path comes closer to a farm than where its own begins. */
export const reachOf = (rank: Home['rank']): number => APPROACH - ENTRY[rank][0][1] + 5;

const position = ({ x, y }: Point): Position => [Math.round(x * 10) / 10, Math.round(y * 10) / 10];

export interface Home {
    id: string;
    name: string;
    rank: Exclude<Rank, 'fronhof'>;
    at: Point;
    reason: string;
}

export interface Placed {
    part: Part;
    left: string[];
    /** The path without the part that belongs to the yard. */
    way: Point[];
}

/** Draws a farm with its gate towards the path that comes in, and lets the path end in front of it. */
export function settle({ id, name, rank, at, reason }: Home, path: Path, around: readonly Thing[]): Placed {
    const far = (point: Point) => Math.hypot(point.x - at.x, point.y - at.y);
    const [[gateU, gateV], ...inside] = ENTRY[rank];
    const start = APPROACH - gateV;
    const outside = path.points.filter(point => far(point) > start + 4);
    const next = outside[0] ?? path.points.at(-1) ?? at;
    // The gate of every farm is drawn in the south, so the south turns towards the path.
    const angle = Math.round((Math.atan2(next.y - at.y, next.x - at.x) * 180) / Math.PI + 90);
    const turn = (angle * Math.PI) / 180;
    /** Metres to the right and up in the template, as a place on the map. */
    const spot = ([u, v]: Spot): Point => ({
        x: at.x + u * Math.cos(turn) - v * Math.sin(turn),
        y: at.y + u * Math.sin(turn) + v * Math.cos(turn),
    });
    const { part, left } = drawFarm(
        {
            id,
            name,
            rank,
            reason,
            at: position(at),
            angle,
            mirror: false,
            fenced: true,
            alone: true,
            access: [[gateU, -start] as const, [gateU, gateV] as const, ...inside].map(corner =>
                position(spot(corner))
            ),
        },
        'niederberg',
        around
    );
    return { part, left, way: [spot([gateU, -start]), ...outside] };
}

/** Moves the end of a way onto the nearest line, because the search ends in the middle of a cell beside it. */
export function joined(way: readonly Point[], lines: readonly (readonly Point[])[]): Point[] {
    const end = way.at(-1);
    if (end === undefined) return [];
    let best = { far: Infinity, point: end };
    for (const line of lines)
        for (const [index, b] of line.entries()) {
            const a = line[index - 1] ?? b;
            const [dx, dy] = [b.x - a.x, b.y - a.y];
            const along = ((end.x - a.x) * dx + (end.y - a.y) * dy) / (dx * dx + dy * dy || 1);
            const share = Math.min(1, Math.max(0, along));
            const point = { x: a.x + share * dx, y: a.y + share * dy };
            const far = Math.hypot(end.x - point.x, end.y - point.y);
            if (far < best.far) best = { far, point };
        }
    return [...way, best.point];
}

interface Cells {
    /** Middle of every plot that belongs to one farm. */
    plots: readonly Point[];
    cell: number;
}

/** The land of one farm as pieces with straight edges. */
function groundOf({ plots, cell }: Cells): Ring[] {
    if (plots.length === 0) return [];
    const [xs, ys] = [plots.map(({ x }) => x), plots.map(({ y }) => y)];
    const [west, north] = [Math.min(...xs) - 2.5 * cell, Math.max(...ys) + 2.5 * cell];
    const columns = Math.round((Math.max(...xs) - west) / cell + 2.5);
    const rows = Math.round((north - Math.min(...ys)) / cell + 2.5);
    const mask = Array<number>(columns * rows).fill(0);
    for (const { x, y } of plots) mask[Math.floor((north - y) / cell) * columns + Math.floor((x - west) / cell)] = 1;
    blur2({ data: mask, width: columns, height: rows }, 0.5);
    const [outline] = contours().size([columns, rows]).thresholds([0.5])(mask);
    return (outline?.coordinates ?? []).flatMap(([outer]) => {
        const ring = (outer ?? []).map(([x = 0, y = 0]): Position => [west + x * cell, north - y * cell]);
        const corners = calm(ring, 20);
        return corners.length < 3 ? [] : [corners];
    });
}

/** Metres from the house to the middle of its land, at most. */
const REACH = 600;

/**
 * One compact block of free plots close to the house. Scattered bits would cost hedges and turning, so a round block a
 * little further away is better than a ragged one next door.
 */
export function blockFor(
    home: Point,
    hectares: number,
    plots: readonly Plot[],
    isFree: (index: number) => boolean
): number[] {
    const count = Math.round(hectares / (plots[0]?.hectares ?? 1));
    const ideal = Math.sqrt((hectares * 10_000) / Math.PI);
    const free = plots.flatMap((plot, index) =>
        isFree(index) && Math.hypot(plot.x - home.x, plot.y - home.y) < REACH + 2 * ideal ? [{ plot, index }] : []
    );
    let best = { score: Infinity, block: [] as number[] };
    for (const { plot: middle } of free) {
        const away = Math.hypot(middle.x - home.x, middle.y - home.y);
        if (away > REACH || away >= best.score) continue;
        const near = free
            .map(({ plot, index }) => ({ index, plot, far: Math.hypot(plot.x - middle.x, plot.y - middle.y) }))
            .toSorted((a, b) => a.far - b.far || a.index - b.index)
            .slice(0, count);
        if (near.length < count) continue;
        const ragged = Math.max(0, (near.at(-1)?.far ?? 0) - ideal);
        const poor = near.reduce((sum, { plot }) => sum + plot.effort, 0) / count;
        const score = away + 3 * ragged + 150 * poor;
        if (score < best.score) best = { score, block: near.map(({ index }) => index) };
    }
    return best.block;
}

/** Bundles of strips on the land of one farm, around everything that is in the way. */
export const fieldsOf = (cells: Cells, taken: readonly Ring[], slope: Parameters<typeof divide>[1]): Bundle[] =>
    groundOf(cells).flatMap(ring => {
        const xs = ring.map(([x]) => x);
        const ys = ring.map(([, y]) => y);
        const isClose = (other: Ring) =>
            other.some(([x]) => x > Math.min(...xs) - 50) &&
            other.some(([x]) => x < Math.max(...xs) + 50) &&
            other.some(([, y]) => y > Math.min(...ys) - 50) &&
            other.some(([, y]) => y < Math.max(...ys) + 50);
        return without(ring, taken.filter(isClose)).flatMap(piece => divide(piece, slope));
    });

export const hectaresOf = (bundles: readonly Bundle[]) =>
    bundles.reduce((sum, { corners }) => sum + areaOf(corners), 0) / 10_000;

/** A yard as a square that no field may touch. */
export const yardOf = ({ at: { x, y }, rank }: Home): Ring => {
    const reach = YARD[rank];
    return [
        [x - reach, y - reach],
        [x + reach, y - reach],
        [x + reach, y + reach],
        [x - reach, y + reach],
    ];
};

export const bands = (lines: readonly (readonly Point[])[], reach: number): Ring[] =>
    lines.flatMap(line => bandsOf(line.map(position), reach));

export const isBeside = (point: Point, lines: readonly (readonly Point[])[], reach: number) =>
    toLines(point, lines) < reach;
