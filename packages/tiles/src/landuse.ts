import { areaAt, contains } from '@urbarium/grid';
import { blur2 } from 'd3-array';

import { applyActivities, readFindings, resistanceOf } from './evidence.ts';
import { inside, isNear, toLines, toPoints } from './geometry.ts';

import type { Use } from './evidence.ts';
import type { Terrain } from './heights.ts';
import type { Soil } from './soil-hints.ts';
import type { Dataset } from '@urbarium/data';
import type { Bounds, Point } from '@urbarium/grid';

/** What the estimate rests on in every time (ADR 0015). The amounts come from the period (ADR 0023). */
export const ASSUMPTIONS = {
    /** Metres above the nearest water that count as wet valley floor. */
    wetHeight: 3,
    wetDistance: 170,
} as const;

/** How much each hint speaks for woods. */
const WEIGHTS = { oldWood: 1.6, slope: 1.1, remote: 0.9, poorSoil: 0.8 } as const;
export const STEEP = 0.2;
const REMOTE = 600;
const CELL = 32;

export interface LandUse {
    columns: number;
    rows: number;
    /** Metres per cell. */
    cell: number;
    /** The north-west corner of the grid. */
    west: number;
    north: number;
    /** Undefined where the overview does not know enough. */
    uses: (Use | undefined)[];
    /** Why a cell has its use: "befund:…", "regel:…" or "modell". */
    reasons: string[];
    /** Direction of the contour line in every cell, in radians: fields are ploughed along the slope. */
    along: number[];
    farms: number;
}

type LandData = Pick<Dataset, 'period' | 'lines' | 'areas' | 'farms' | 'places' | 'findings'>;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The indices of the `count` highest scores. */
export function best(scores: readonly number[], count: number): Set<number> {
    const ranked: number[] = [];
    for (const [index, score] of scores.entries()) if (score > -Infinity) ranked.push(index);
    // Typed, because the whole square has more than a million cells.
    const sorted = Uint32Array.from(ranked).sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0) || a - b);
    return new Set(sorted.subarray(0, count));
}

export function sampler(terrain: Terrain) {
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
export function dense(points: readonly (readonly [number, number])[]): Point[] {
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
 * Estimates the use of the land at the time of the map. The amounts come from the literature, the places
 * from hints: old woods, soil, slope, wet ground and the distance to farms.
 */
export function estimateLandUse(terrain: Terrain, soil: Soil, data: LandData, area: Bounds): LandUse {
    const columns = Math.ceil((area.east - area.west) / CELL);
    const rows = Math.ceil((area.north - area.south) / CELL);
    const cells: Point[] = Array.from({ length: columns * rows }, (_, index) => ({
        x: area.west + ((index % columns) + 0.5) * CELL,
        y: area.north - (Math.floor(index / columns) + 0.5) * CELL,
    }));
    const { at, gradient } = sampler(terrain);
    const waters = data.lines
        .filter(({ kind }) => kind === 'fluss' || kind === 'bach')
        .map(({ points }) => dense(points).filter(({ x, y }) => isNear([[x, y]], area)))
        .filter(points => points.length > 0);
    const oldWoods = data.areas.flatMap(({ rings }) => rings.map(ring => ring.map(([x, y]) => ({ x, y }))));
    const farms = [
        ...data.farms.map(([x, y]) => ({ x, y })),
        ...data.places.map(({ east, north }) => ({ x: east, y: north })),
    ];

    const ownFarms = data.farms.filter(([x, y]) => contains(area, x, y)).length;

    const evidence = readFindings(cells, data.findings);
    const slopes = cells.map(gradient);
    const soils = cells.map(({ x, y }) => soil(x, y, CELL));
    const wet = cells.map(
        (cell, index) => evidence.allows(index, 'meadow') && ((soils[index]?.wet ?? 0) > 0.5 || isWet(cell, waters, at))
    );
    const remote = cells.map(cell => clamp(toPoints(cell, farms) / REMOTE));
    const steep = slopes.map(({ x, y }) => clamp(Math.hypot(x, y) / STEEP));

    // Smoothing turns single cells into woods with an outline.
    const wooded = cells.map(
        (cell, index) =>
            WEIGHTS.oldWood * Number(oldWoods.some(ring => inside(cell, ring))) +
            WEIGHTS.slope * (steep[index] ?? 0) +
            WEIGHTS.remote * (remote[index] ?? 0) +
            WEIGHTS.poorSoil * (soils[index]?.poor ?? 0)
    );
    blur2({ data: wooded, width: columns, height: rows }, 1.6);
    const reserved = applyActivities(cells, data.findings.activities, CELL, (index, use) =>
        evidence.settled(index) === undefined && wet[index] !== true && evidence.allows(index, use)
            ? resistanceOf(use, wooded[index] ?? 0)
            : undefined
    );
    const isFree = (index: number, use: Use) =>
        evidence.settled(index) === undefined &&
        !reserved.has(index) &&
        wet[index] !== true &&
        evidence.allows(index, use);
    /** Fills up to the assumed amount. What sources already settle counts towards it. */
    const fill = (use: Use, count: number, scores: readonly number[], taken?: Set<number>): Set<number> => {
        const given = cells.filter((_, index) => (evidence.settled(index) ?? reserved.get(index))?.use === use).length;
        return best(
            scores.map((score, index) =>
                isFree(index, use) && taken?.has(index) !== true ? score + evidence.bonus(index, use) : -Infinity
            ),
            Math.max(0, count - given)
        );
    };
    const woods = fill('wood', Math.round(cells.length * data.period.woodShare), wooded);
    const arable = fill(
        'arable',
        Math.round((ownFarms * data.period.arablePerFarm * 10_000) / CELL ** 2),
        cells.map((_, index) => -(steep[index] ?? 0) - 1.5 * (remote[index] ?? 0)),
        woods
    );

    const decided = cells.map((_, index): { use: Use; reason: string } => {
        const known = evidence.settled(index) ?? reserved.get(index);
        if (known !== undefined) return known;
        if (wet[index] === true) return { use: 'meadow', reason: 'modell' };
        if (woods.has(index)) return { use: 'wood', reason: 'modell' };
        if (arable.has(index)) return { use: 'arable', reason: 'modell' };
        return evidence.hinted(index) ?? { use: 'pasture', reason: 'modell' };
    });
    const uses = decided.map(({ use }) => use);
    return {
        columns,
        rows,
        cell: CELL,
        west: area.west,
        north: area.north,
        uses,
        reasons: decided.map(({ reason }) => reason),
        along: slopes.map(({ x, y }) => Math.atan2(-x, -y)),
        farms: ownFarms,
    };
}

/** An area with fine tiles and the land in it. */
export interface Detail {
    area: Bounds;
    land: LandUse;
}

/** How much of the finished ground has each use. Where areas overlap, only the first one counts. */
export function sharesOf(details: readonly Detail[]): Record<Use, number> {
    const areas = details.map(({ area }) => area);
    const counts: Record<Use, number> = { wood: 0, arable: 0, meadow: 0, pasture: 0, orchard: 0 };
    let total = 0;
    for (const [owner, { area, land }] of details.entries()) {
        for (const [index, use] of land.uses.entries()) {
            // The last cells may reach over the edge. They still belong to the area.
            const x = Math.min(area.east - 1, land.west + ((index % land.columns) + 0.5) * land.cell);
            const y = Math.max(area.south + 1, land.north - (Math.floor(index / land.columns) + 0.5) * land.cell);
            if (use === undefined || areaAt(areas, x, y) !== owner) continue;
            counts[use]++;
            total++;
        }
    }
    return {
        wood: counts.wood / total,
        arable: counts.arable / total,
        meadow: counts.meadow / total,
        pasture: counts.pasture / total,
        orchard: counts.orchard / total,
    };
}
