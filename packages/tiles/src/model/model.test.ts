import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { classify } from './landscapes.ts';
import { estimateProfessions } from './professions.ts';
import { loadSheets, residentsOf } from './square.ts';
import { LANDSCAPES_FILE, PEOPLE_FILE, summarise } from './summary.ts';

const sheets = loadSheets();
const professions = estimateProfessions(sheets);
const indexOf = (id: string) => sheets.findIndex(sheet => sheet.id === id);
const expected = (name: string, id: string) =>
    professions.find(profession => profession.name === name)?.sheets[indexOf(id)]?.all ?? NaN;

describe('estimates', () => {
    it('are up to date (otherwise run: pnpm --filter @urbarium/tiles model)', async () => {
        const { people, landscapes } = await summarise();
        expect(readFileSync(PEOPLE_FILE, 'utf8')).toBe(people);
        expect(readFileSync(LANDSCAPES_FILE, 'utf8')).toBe(landscapes);
    });
});

describe('loadSheets', () => {
    it('covers the target square of 120 by 120 kilometres', () => {
        expect(sheets.reduce((sum, { area }) => sum + area, 0)).toBeCloseTo(14_400);
    });

    it('counts the whole sheet around Düssel, not the village', () => {
        const sheet = sheets[indexOf('360-5680')];
        expect(sheet === undefined ? NaN : residentsOf(sheet)).toBeCloseTo(2600);
    });
});

describe('estimateProfessions', () => {
    it('puts everyone it counts on a sheet, and nobody lives from a craft twice', () => {
        for (const { total, main, range } of professions) {
            expect(main).toBeLessThanOrEqual(total + 1e-6);
            expect(range[0]).toBeLessThanOrEqual(total);
            expect(range[1]).toBeGreaterThanOrEqual(total);
        }
    });

    it('finds learned physicians in Cologne but not around Düssel', () => {
        expect(expected('Gelehrte Ärzte', '350-5640')).toBeGreaterThan(1);
        expect(expected('Gelehrte Ärzte', '360-5680')).toBe(0);
    });
});

describe('classify', () => {
    it('tells the landscapes apart by bank, height and soil', () => {
        expect(classify({ east: 336, north: 5650, height: 80, soil: 80 })).toBe('B');
        expect(classify({ east: 339, north: 5674, height: 40, soil: 55 })).toBe('R');
        expect(classify({ east: 351, north: 5670, height: 50, soil: 30 })).toBe('D');
        expect(classify({ east: 362, north: 5681, height: 190, soil: 50 })).toBe('N');
        expect(classify({ east: 372, north: 5660, height: 290, soil: 30 })).toBe('O');
    });

    it('does not take ground without a rating for sand', () => {
        expect(classify({ east: 339, north: 5674, height: 40, soil: undefined })).toBe('R');
    });
});
