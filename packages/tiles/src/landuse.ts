import { COVERAGE } from '@urbarium/grid';
import { blur2 } from 'd3-array';

import { inside, toLines, toPoints } from './geometry.ts';

import type { Terrain } from './heights.ts';
import type { Dataset } from '@urbarium/data';
import type { Point } from '@urbarium/grid';

/** What the estimate rests on (ADR 0015). Change a value, render again, and the map follows. */
export const ASSUMPTIONS = {
    /** Share of woods around 1300. Plausible: 0.15 to 0.3. */
    woodShare: 0.2,
    /** Hectares of arable land per farm: a full farm of about 30 Morgen. */
    arablePerFarm: 10,
    /** Metres above the nearest water that count as wet valley floor. */
    wetHeight: 3,
    wetDistance: 170,
} as const;

/** How much each hint speaks for woods. */
const WEIGHTS = { oldWood: 1.6, slope: 1.1, remote: 0.9 } as const;
const STEEP = 0.2;
const REMOTE = 600;
const CELL = 32;

export type Use = 'wood' | 'arable' | 'meadow' | 'pasture';

export interface LandUse {
    columns: number;
    rows: number;
    /** Metres per cell. The grid starts at the north-west corner of COVERAGE. */
    cell: number;
    uses: Use[];
    /** Direction of the contour line in every cell, in radians: fields are ploughed along the slope. */
    along: number[];
    shares: Record<Use, number>;
    farms: number;
}

type LandData = Pick<Dataset, 'lines' | 'areas' | 'farms' | 'places'>;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The indices of the `count` highest scores. */
function best(scores: readonly number[], count: number): Set<number> {
    const ranked = scores.map((score, index) => ({ score, index })).filter(({ score }) => score > -Infinity);
    ranked.sort((a, b) => b.score - a.score || a.index - b.index);
    return new Set(ranked.slice(0, count).map(({ index }) => index));
}

function sampler(terrain: Terrain) {
    const [west, north] = terrain.positionOf(0, 0);
    const [east] = terrain.positionOf(1, 0);
    const size = east - west;
    const at = (x: number, y: number) => {
        const column = Math.min(terrain.width - 1, Math.max(0, Math.floor((x - west) / size)));
        const row = Math.min(terrain.height - 1, Math.max(0, Math.floor((north - y) / size)));
        return terrain.heights[row * terrain.width + column] ?? 0;
    };
    const gradient = ({ x, y }: Point) => ({
        x: (at(x + CELL, y) - at(x - CELL, y)) / (2 * CELL),
        y: (at(x, y + CELL) - at(x, y - CELL)) / (2 * CELL),
    });
    return { at, gradient };
}

/** Height above the nearest point of a water line, only close to the water. */
function isWet(point: Point, waters: readonly Point[][], at: (x: number, y: number) => number): boolean {
    if (toLines(point, waters) > ASSUMPTIONS.wetDistance) return false;
    let nearest = { distance: Infinity, height: 0 };
    for (const water of waters.flat()) {
        const distance = Math.hypot(water.x - point.x, water.y - point.y);
        if (distance < nearest.distance) nearest = { distance, height: at(water.x, water.y) };
    }
    return at(point.x, point.y) - nearest.height < ASSUMPTIONS.wetHeight;
}

/** Every bend at most 40 m from the next, so the nearest point is close to the nearest spot on the line. */
function dense(points: readonly (readonly [number, number])[]): Point[] {
    return points.flatMap(([x, y], index) => {
        const next = points[index + 1];
        if (next === undefined) return [{ x, y }];
        const steps = Math.ceil(Math.hypot(next[0] - x, next[1] - y) / 40);
        return Array.from({ length: steps }, (_, step) => ({
            x: x + ((next[0] - x) * step) / steps,
            y: y + ((next[1] - y) * step) / steps,
        }));
    });
}

/**
 * Estimates the use of the land around 1300. The amounts come from the literature, the places
 * from hints: old woods, slope, wet ground and the distance to farms.
 */
export function estimateLandUse(terrain: Terrain, data: LandData): LandUse {
    const columns = Math.round((COVERAGE.east - COVERAGE.west) / CELL);
    const rows = Math.round((COVERAGE.north - COVERAGE.south) / CELL);
    const cells: Point[] = Array.from({ length: columns * rows }, (_, index) => ({
        x: COVERAGE.west + ((index % columns) + 0.5) * CELL,
        y: COVERAGE.north - (Math.floor(index / columns) + 0.5) * CELL,
    }));
    const { at, gradient } = sampler(terrain);
    const waters = data.lines
        .filter(({ kind }) => kind === 'fluss' || kind === 'bach')
        .map(({ points }) => dense(points));
    const oldWoods = data.areas.flatMap(({ rings }) => rings.map(ring => ring.map(([x, y]) => ({ x, y }))));
    const farms = [
        ...data.farms.map(([x, y]) => ({ x, y })),
        ...data.places.map(({ east, north }) => ({ x: east, y: north })),
    ];

    const slopes = cells.map(gradient);
    const wet = cells.map(cell => isWet(cell, waters, at));
    const remote = cells.map(cell => clamp(toPoints(cell, farms) / REMOTE));
    const steep = slopes.map(({ x, y }) => clamp(Math.hypot(x, y) / STEEP));

    // Smoothing turns single cells into woods with an outline.
    const wooded = cells.map(
        (cell, index) =>
            WEIGHTS.oldWood * Number(oldWoods.some(ring => inside(cell, ring))) +
            WEIGHTS.slope * (steep[index] ?? 0) +
            WEIGHTS.remote * (remote[index] ?? 0)
    );
    blur2({ data: wooded, width: columns, height: rows }, 1.6);
    const woods = best(
        wooded.map((score, index) => (wet[index] === true ? -Infinity : score)),
        Math.round(cells.length * ASSUMPTIONS.woodShare)
    );

    const arable = best(
        cells.map((_, index) =>
            wet[index] === true || woods.has(index) ? -Infinity : -(steep[index] ?? 0) - 1.5 * (remote[index] ?? 0)
        ),
        Math.round((data.farms.length * ASSUMPTIONS.arablePerFarm * 10_000) / CELL ** 2)
    );

    const uses = cells.map((_, index): Use => {
        if (wet[index] === true) return 'meadow';
        if (woods.has(index)) return 'wood';
        return arable.has(index) ? 'arable' : 'pasture';
    });
    const share = (use: Use) => uses.filter(other => other === use).length / uses.length;
    return {
        columns,
        rows,
        cell: CELL,
        uses,
        along: slopes.map(({ x, y }) => Math.atan2(-x, -y)),
        shares: { wood: share('wood'), arable: share('arable'), meadow: share('meadow'), pasture: share('pasture') },
        farms: data.farms.length,
    };
}
