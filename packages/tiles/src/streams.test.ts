import { readFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { describe, expect, it } from 'vitest';

import { applyFixes, foreignLines, toGeoJson } from './brooks.ts';
import { DATA_DIR, HEIGHTS_FILE, SQUARE_FILE, VALLEY_FILE } from './fingerprint.ts';
import { loadTerrain, SQUARE } from './heights.ts';
import { loadRelief } from './relief.ts';
import { drain, findBrooks, isComputed, knownWaters, wateredCells } from './streams.ts';

import type { Relief } from './streams.ts';
import type { Fix } from '@urbarium/data';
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

describe('applyFixes', () => {
    const course = [
        { x: 1000, y: 1000 },
        { x: 2000, y: 1000 },
    ];
    const other = course.map(({ x, y }) => ({ x, y: y + 1000 }));
    const base = { step: '04-baeche', reason: 'Darum.' };
    const name: Fix = { ...base, id: 'bach-a', at: [1500, 1040], name: 'Bach A' };

    it('changes only the brook it means and keeps the file name', () => {
        const { brooks, errors } = applyFixes([other, course], [name]);
        expect(errors).toEqual([]);
        expect(brooks.map(({ id }) => id)).toEqual(['bach-2000-2000', 'bach-a']);
        expect(brooks[1]).toMatchObject({ name: 'Bach A', ground: 'annahme', method: 'baeche' });
    });

    it('survives a run that moves the brook a little', () => {
        const moved = course.map(({ x, y }) => ({ x: x + 30, y: y - 40 }));
        expect(applyFixes([moved], [name]).brooks[0]?.id).toBe('bach-a');
    });

    it('drops a wrong brook and replaces a course', () => {
        expect(applyFixes([course], [{ ...base, id: 'weg-damit', at: [1500, 1000], drop: true }]).brooks).toEqual([]);
        const drawn = {
            ground: 'tal',
            sources: ['uraufnahme-1846'],
            points: [
                [1, 2],
                [3, 4],
            ],
        } as const;
        const fix = {
            ...name,
            course: {
                ...drawn,
                sources: [...drawn.sources],
                points: [
                    [1, 2],
                    [3, 4],
                ],
            },
        } as Fix;
        const [brook] = applyFixes([course], [fix]).brooks;
        expect(brook).toMatchObject({
            ground: 'tal',
            method: undefined,
            points: [
                [1, 2],
                [3, 4],
            ],
        });
    });

    it('reports a correction without its brook, and two for the same one', () => {
        expect(applyFixes([other], [name]).errors).toEqual([expect.stringContaining('fixes/bach-a.md')]);
        const twice = applyFixes([course], [name, { ...name, id: 'bach-b' }]);
        expect(twice.errors).toEqual([expect.stringContaining('denselben Bach')]);
    });

    it('leaves the corrections of other steps alone', () => {
        const farm = { ...name, step: '11-hoefe', at: [9, 9] } as Fix;
        expect(applyFixes([course], [farm])).toMatchObject({ errors: [], brooks: [{ name: 'Bach ohne Namen' }] });
    });

    it('does not touch lines that somebody drew by hand', () => {
        const { lines } = loadDataset(DATA_DIR);
        const river = { ...name, id: 'duessel' };
        expect(foreignLines(lines, [river])).toEqual([expect.stringContaining('von Hand gezeichnet')]);
        expect(foreignLines(lines, [{ ...name, id: 'bach-duessel-nord' }])).toEqual([]);
    });
});

const readRelief = async () =>
    await loadRelief(VALLEY_FILE, await loadTerrain(HEIGHTS_FILE), await loadTerrain(SQUARE_FILE, SQUARE));

it('leads to the brooks in data/lines (otherwise run: pnpm --filter @urbarium/tiles streams)', async () => {
    const data = loadDataset(DATA_DIR);
    const { brooks, errors } = applyFixes(findBrooks(await readRelief(), knownWaters(data), COVERAGE), data.fixes);
    expect([...errors, ...foreignLines(data.lines, data.fixes)]).toEqual([]);
    const existing = data.lines.filter(line => isComputed(line, data.fixes)).map(({ id }) => id);
    expect(brooks.map(({ id }) => id).toSorted()).toEqual(existing.toSorted());
    for (const brook of brooks) {
        expect(readFileSync(`${DATA_DIR}/lines/${brook.id}.geojson`, 'utf8'), brook.id).toBe(toGeoJson(brook));
    }
});

it('finds the waters that were drawn after the map of 1846', async () => {
    const relief = await readRelief();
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
    const points = knownWaters(loadDataset(DATA_DIR))
        .flat()
        .filter(({ x, y }) => x > COVERAGE.west && x < COVERAGE.east && y > COVERAGE.south && y < COVERAGE.north);
    expect(points.length).toBeGreaterThan(400);
    expect(points.filter(isWateredNear).length / points.length).toBeGreaterThan(0.95);
});
