import { COVERAGE, EXTENT } from '@urbarium/grid';
import { blur2 } from 'd3-array';

import { applyActivities, resistanceOf } from './evidence.ts';
import { ASSUMPTIONS, best, dense, sampler, STEEP } from './landuse.ts';

import type { Use } from './evidence.ts';
import type { Terrain } from './heights.ts';
import type { LandUse } from './landuse.ts';
import type { Dataset } from '@urbarium/data';

const CELL = 50;
/** Flat land gets no hills: below this slope the overview stays empty instead of showing pasture. */
const GENTLE = 0.04;
/** Cells over which steep ground is smoothed, so woods get an outline. */
const SMOOTH = 4;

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
function wetCells(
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
 * on the steepest ground, meadows along the rivers, and activities get the land they need. Fields are left out, because nothing says where they were.
 */
export function estimateOverview(terrain: Terrain, data: OverviewData, detail: LandUse): LandUse {
    const columns = (EXTENT.east - EXTENT.west) / CELL;
    const rows = (EXTENT.north - EXTENT.south) / CELL;
    const { at, gradient } = sampler(terrain);
    const cells = Array.from({ length: columns * rows }, (_, index) => ({
        x: EXTENT.west + ((index % columns) + 0.5) * CELL,
        y: EXTENT.north - (Math.floor(index / columns) + 0.5) * CELL,
    }));
    const slopes = cells.map(gradient);
    const slopeOf = (index: number) => Math.hypot(slopes[index]?.x ?? 0, slopes[index]?.y ?? 0);
    const wet = wetCells(data, columns, rows, at);
    const steep = { data: cells.map((_, index) => Math.min(1, slopeOf(index) / STEEP)), width: columns, height: rows };
    blur2(steep, SMOOTH);
    const reserved = applyActivities(cells, data.findings.activities, CELL, (index, use) =>
        wet.has(index) ? undefined : resistanceOf(use, steep.data[index] ?? 0)
    );
    const given = [...reserved.values()].filter(({ use }) => use === 'wood').length;
    const woods = best(
        steep.data.map((score, index) => (wet.has(index) || reserved.has(index) ? -Infinity : score)),
        Math.max(0, Math.round(cells.length * data.period.woodShare) - given)
    );

    const inDetail = ({ x, y }: { x: number; y: number }): number | undefined => {
        if (x < COVERAGE.west || x >= COVERAGE.east || y <= COVERAGE.south || y > COVERAGE.north) return undefined;
        const column = Math.floor((x - detail.west) / detail.cell);
        return Math.floor((detail.north - y) / detail.cell) * detail.columns + column;
    };
    const guess = (index: number): Use | undefined => {
        if (wet.has(index)) return 'meadow';
        const known = reserved.get(index);
        if (known !== undefined) return known.use;
        if (woods.has(index)) return 'wood';
        return slopeOf(index) > GENTLE ? 'pasture' : undefined;
    };
    const uses = cells.map((cell, index) => {
        const known = inDetail(cell);
        return known === undefined ? guess(index) : detail.uses[known];
    });
    return {
        ...detail,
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
