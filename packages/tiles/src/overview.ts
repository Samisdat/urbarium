import { areaAt, EXTENT } from '@urbarium/grid';
import { blur2 } from 'd3-array';

import { applyActivities, resistanceOf } from './evidence.ts';
import { ASSUMPTIONS, best, dense, sampler, STEEP } from './landuse.ts';
import { plainCells } from './plain.ts';

import type { Use } from './evidence.ts';
import type { Terrain } from './heights.ts';
import type { Detail, LandUse } from './landuse.ts';
import type { Soil } from './soil-hints.ts';
import type { Dataset } from '@urbarium/data';

const CELL = 50;
/** Flat land gets no hills: below this slope the overview stays empty instead of showing pasture. */
const GENTLE = 0.04;
/** Cells over which the hints are smoothed, so woods get an outline. */
const SMOOTH = 2;
/**
 * How much each hint speaks for woods. Around Düssel the woods of 1846 follow poor soil far more than slope, but that
 * is the only place where it could be checked (ADR 0015).
 */
const WEIGHTS = { poorSoil: 2, slope: 1, waterlogged: 1 } as const;
/** Cells around a cell that decide whether it lies in the plain, about 400 m. */
const PLAIN_REACH = 8;

type OverviewData = Pick<Dataset, 'period' | 'lines' | 'findings'>;

/** Cells of a grid whose centre lies within `reach` of a point. */
function around(x: number, y: number, reach: number, columns: number, rows: number) {
    const from = (value: number) => Math.max(0, Math.floor((value - reach) / CELL));
    const to = (value: number, count: number) => Math.min(count - 1, Math.floor((value + reach) / CELL));
    const [left, top] = [x - EXTENT.west, EXTENT.north - y];
    const cells: { cell: number; distance: number }[] = [];
    for (let row = from(top); row <= to(top, rows); row++) {
        for (let column = from(left); column <= to(left, columns); column++) {
            const distance = Math.hypot((column + 0.5) * CELL - left, (row + 0.5) * CELL - top);
            if (distance <= reach) cells.push({ cell: row * columns + column, distance });
        }
    }
    return cells;
}

/** Low cells next to water. */
function lowCells(
    data: OverviewData,
    columns: number,
    rows: number,
    at: (x: number, y: number) => number
): Set<number> {
    const nearest = new Map<number, { distance: number; height: number }>();
    const banks = data.lines
        .filter(({ kind }) => kind === 'fluss' || kind === 'bach')
        .flatMap(({ points, width = 0 }) =>
            dense(points).map(({ x, y }) => ({ x, y, reach: ASSUMPTIONS.wetDistance + width / 2 }))
        );
    for (const { x, y, reach } of banks) {
        const height = at(x, y);
        for (const { cell, distance } of around(x, y, reach, columns, rows)) {
            if (distance < (nearest.get(cell)?.distance ?? Infinity)) nearest.set(cell, { distance, height });
        }
    }
    const isLow = (cell: number, height: number) => {
        const x = EXTENT.west + ((cell % columns) + 0.5) * CELL;
        const y = EXTENT.north - (Math.floor(cell / columns) + 0.5) * CELL;
        return at(x, y) - height < ASSUMPTIONS.wetHeight;
    };
    return new Set([...nearest].filter(([cell, { height }]) => isLow(cell, height)).map(([cell]) => cell));
}

/**
 * Land use of the whole square, coarser than around Düssel: farms and old woods are only known there. Woods stand
 * on poor, steep and waterlogged ground, meadows along the rivers and where the groundwater is high, and activities get
 * the land they need. The plain has its own share of woods, otherwise the hills would take them all. Fields are left
 * out, because nothing says where they were.
 */
export function estimateOverview(
    terrain: Terrain,
    soil: Soil,
    data: OverviewData,
    details: readonly Detail[]
): LandUse {
    const columns = (EXTENT.east - EXTENT.west) / CELL;
    const rows = (EXTENT.north - EXTENT.south) / CELL;
    const { at, gradient } = sampler(terrain);
    const cells = Array.from({ length: columns * rows }, (_, index) => ({
        x: EXTENT.west + ((index % columns) + 0.5) * CELL,
        y: EXTENT.north - (Math.floor(index / columns) + 0.5) * CELL,
    }));
    const slopes = cells.map(gradient);
    const slopeOf = (index: number) => Math.hypot(slopes[index]?.x ?? 0, slopes[index]?.y ?? 0);
    const wet = lowCells(data, columns, rows, at);
    const most = WEIGHTS.poorSoil + WEIGHTS.slope + WEIGHTS.waterlogged;
    const score = (x: number, y: number, index: number) => {
        const hints = soil(x, y, CELL);
        if (hints.wet > 0.5) wet.add(index);
        const steep = Math.min(1, slopeOf(index) / STEEP);
        return (WEIGHTS.poorSoil * hints.poor + WEIGHTS.slope * steep + WEIGHTS.waterlogged * hints.waterlogged) / most;
    };
    const wooded = { data: cells.map(({ x, y }, index) => score(x, y, index)), width: columns, height: rows };
    blur2(wooded, SMOOTH);
    const reserved = applyActivities(cells, data.findings.activities, CELL, (index, use) =>
        wet.has(index) ? undefined : resistanceOf(use, wooded.data[index] ?? 0)
    );

    const plain = plainCells(
        cells.map(({ x, y }) => at(x, y)),
        columns,
        PLAIN_REACH
    );
    const inPlain = Math.round(plain.filter(Boolean).length * data.period.plainWoodShare);
    /** The best places for woods in the plain or in the hills. What activities already hold counts towards them. */
    const woodsOf = (isPlain: boolean, count: number) => {
        const given = [...reserved].filter(([index, { use }]) => use === 'wood' && plain[index] === isPlain).length;
        const scores = wooded.data.map((score, index) =>
            plain[index] !== isPlain || wet.has(index) || reserved.has(index) ? -Infinity : score
        );
        return best(scores, Math.max(0, count - given));
    };
    const woods = new Set([
        ...woodsOf(true, inPlain),
        ...woodsOf(false, Math.round(cells.length * data.period.woodShare) - inPlain),
    ]);

    const areas = details.map(({ area }) => area);
    /** The fine estimate wins wherever there is one. */
    const inDetail = ({ x, y }: { x: number; y: number }): Use | undefined => {
        const land = details[areaAt(areas, x, y)]?.land;
        if (land === undefined) return undefined;
        const column = Math.floor((x - land.west) / land.cell);
        return land.uses[Math.floor((land.north - y) / land.cell) * land.columns + column];
    };
    const guess = (index: number): Use | undefined => {
        if (wet.has(index)) return 'meadow';
        const known = reserved.get(index);
        if (known !== undefined) return known.use;
        if (woods.has(index)) return 'wood';
        return slopeOf(index) > GENTLE ? 'pasture' : undefined;
    };
    const uses = cells.map((cell, index) => inDetail(cell) ?? guess(index));
    return {
        farms: details.reduce((sum, { land }) => sum + land.farms, 0),
        columns,
        rows,
        cell: CELL,
        west: EXTENT.west,
        north: EXTENT.north,
        uses,
        reasons: uses.map((_, index) => reserved.get(index)?.reason ?? 'modell'),
        along: slopes.map(({ x, y }) => Math.atan2(-x, -y)),
    };
}
