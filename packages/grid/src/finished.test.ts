import { describe, expect, it } from 'vitest';

import { EXTENT } from './extent.ts';
import { areaAt, disjoint, FINISHED, intersect, surfaceOf } from './finished.ts';
import { tilesAt } from './tiles.ts';

const cutOut = { west: 359_576, east: 365_000, south: 5_676_376, north: 5_682_520 };
const sheet = { west: 360_000, east: 370_000, south: 5_680_000, north: 5_690_000 };

describe('finished areas (ADR 0007)', () => {
    it('lie inside the square', () => {
        for (const area of FINISHED) {
            expect(area.west).toBeLessThan(area.east);
            expect(area.south).toBeLessThan(area.north);
            expect(intersect(area, EXTENT)).toEqual(area);
        }
    });

    it('count shared ground once', () => {
        const shared = (365_000 - 360_000) * (5_682_520 - 5_680_000);
        expect(surfaceOf([cutOut, sheet])).toBe(5424 * 6144 + 10_000 ** 2 - shared);
        expect(surfaceOf([cutOut, cutOut])).toBe(5424 * 6144);
    });

    it('split into parts that do not overlap', () => {
        const parts = disjoint([cutOut, sheet]);
        for (const [index, part] of parts.entries()) {
            for (const other of parts.slice(index + 1)) expect(intersect(part, other)).toBeUndefined();
        }
        expect(disjoint([sheet])).toEqual([sheet]);
    });

    it('let the first entry decide where two overlap', () => {
        expect(areaAt([cutOut, sheet], 364_429, 5_680_777)).toBe(0);
        expect(areaAt([sheet, cutOut], 364_429, 5_680_777)).toBe(0);
        expect(areaAt([cutOut, sheet], 369_000, 5_689_000)).toBe(1);
        expect(areaAt([cutOut, sheet], 340_000, 5_689_000)).toBe(-1);
    });

    it('get every tile once, also the ones that two of them share', () => {
        const paths = tilesAt(5, [cutOut, sheet]).map(({ column, row }) => `${column}/${row}`);
        expect(new Set(paths).size).toBe(paths.length);
        expect(paths).toEqual(expect.arrayContaining(['12/12', '17/6']));
        expect(paths).not.toContain('17/12');
    });

    it('finds no shared area for separate bounds', () => {
        const a = { west: 0, east: 1, south: 0, north: 1 };
        expect(intersect(a, { west: 2, east: 3, south: 0, north: 1 })).toBeUndefined();
        expect(intersect(a, { west: 0.5, east: 3, south: -1, north: 0.5 })).toEqual({
            west: 0.5,
            east: 1,
            south: 0,
            north: 0.5,
        });
    });
});
