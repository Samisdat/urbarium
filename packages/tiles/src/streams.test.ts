import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { describe, expect, it } from 'vitest';

import { DATA_DIR, HEIGHTS_FILE, SQUARE_FILE, VALLEY_FILE } from './fingerprint.ts';
import { loadTerrain, SQUARE } from './heights.ts';
import { loadRelief } from './relief.ts';
import { drain, findBrooks, knownWaters, wateredCells } from './streams.ts';

import type { Relief } from './streams.ts';
import type { Point } from '@urbarium/grid';

const SIZE = 60;
const CELL = 25;

/** A valley from west to east with steep sides. The soil shows its floor from column 20 on. */
const valley: Relief = {
    heights: Float64Array.from(
        { length: SIZE * SIZE },
        (_, index) => 100 - (index % SIZE) * 0.5 + Math.abs(Math.floor(index / SIZE) - 30) * 2
    ),
    valleys: Uint8Array.from({ length: SIZE * SIZE }, (_, index) =>
        Number(Math.floor(index / SIZE) === 30 && index % SIZE >= 20)
    ),
    columns: SIZE,
    cell: CELL,
    west: 0,
    north: SIZE * CELL,
};
const ALL = { west: 0, east: SIZE * CELL, south: 0, north: SIZE * CELL };

describe('drain', () => {
    it('leads water out of a hollow over its lowest rim', () => {
        // Five by five cells: a hole in the middle, and the rim is lowest in the east.
        const heights = new Float64Array(25).fill(9);
        for (const cell of [6, 7, 8, 11, 16, 17, 18]) heights[cell] = 8;
        heights[12] = 1;
        heights[13] = 5;
        heights[14] = 4;
        const { to } = drain(heights, 5);
        expect([to[12], to[13], to[14]]).toEqual([13, 14, -1]);
    });
});

describe('findBrooks', () => {
    it('starts on the valley floor and follows the valley to its mouth', () => {
        const brooks = findBrooks(valley, [], ALL);
        expect(brooks).toHaveLength(1);
        const [first, last] = [brooks[0]?.[0], brooks[0]?.at(-1)];
        expect(first?.x).toBeGreaterThan(20 * CELL - 1);
        expect(last?.x).toBeGreaterThan((SIZE - 2) * CELL);
        expect(first?.y).toBe(last?.y);
    });

    it('draws nothing where the soil shows no valley floor, and no known brook twice', () => {
        expect(findBrooks({ ...valley, valleys: new Uint8Array(SIZE * SIZE) }, [], ALL)).toEqual([]);
        const y = (SIZE - 30.5) * CELL;
        const known: Point[] = Array.from({ length: SIZE }, (_, index) => ({ x: index * CELL, y }));
        expect(findBrooks(valley, [known], ALL)).toEqual([]);
    });
});

it('finds the waters that were drawn after the map of 1846', async () => {
    const relief = await loadRelief(
        VALLEY_FILE,
        await loadTerrain(HEIGHTS_FILE),
        await loadTerrain(SQUARE_FILE, SQUARE)
    );
    const { isWatered } = wateredCells(relief);
    const isWateredNear = ({ x, y }: Point) => {
        const [column, row] = [(x - relief.west) / relief.cell, (relief.north - y) / relief.cell];
        for (let r = Math.floor(row) - 4; r <= row + 4; r++) {
            for (let c = Math.floor(column) - 4; c <= column + 4; c++) {
                const distance = Math.hypot(c + 0.5 - column, r + 0.5 - row) * relief.cell;
                if (distance <= 100 && isWatered[r * relief.columns + c] === 1) return true;
            }
        }
        return false;
    };
    const points = knownWaters(loadDataset(DATA_DIR).lines)
        .flat()
        .filter(({ x, y }) => x > COVERAGE.west && x < COVERAGE.east && y > COVERAGE.south && y < COVERAGE.north);
    expect(points.length).toBeGreaterThan(400);
    expect(points.filter(isWateredNear).length / points.length).toBeGreaterThan(0.95);
});
