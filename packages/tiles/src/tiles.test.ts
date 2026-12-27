import { readFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { describe, expect, it } from 'vitest';

import { DATA_DIR, fingerprint, FINGERPRINT_FILE, HEIGHTS_FILE, SOIL_FILE } from './fingerprint.ts';
import { inside, toLines, toPoints } from './geometry.ts';
import { drawGround } from './ground.ts';
import { loadTerrain } from './heights.ts';
import { estimateLandUse } from './landuse.ts';
import { resolveTokens } from './palette.ts';
import { loadSoil } from './soil-hints.ts';

describe('tiles', () => {
    it('are up to date (otherwise run: pnpm --filter @urbarium/tiles render)', () => {
        expect(readFileSync(FINGERPRINT_FILE, 'utf8').trim()).toBe(fingerprint());
    });
});

describe('drawGround', () => {
    it('draws the same ground twice, on whole tiles and only with known colours', async () => {
        const terrain = await loadTerrain(HEIGHTS_FILE);
        const data = loadDataset(DATA_DIR);
        const land = estimateLandUse(terrain, await loadSoil(SOIL_FILE), data);
        const ground = drawGround(4, terrain, data, land);
        expect(drawGround(4, terrain, data, land).svg).toBe(ground.svg);
        expect(ground.size).toEqual({ width: 2048, height: 2048 });
        expect(ground.origin).toEqual({ column: 6, row: 5 });
        expect(resolveTokens(ground.svg)).not.toContain('var(');
    });

    it('refuses an unknown colour', () => {
        expect(() => resolveTokens('<path fill="var(--yarn-purple)"/>')).toThrow('--yarn-purple');
    });
});

describe('estimateLandUse', async () => {
    const data = loadDataset(DATA_DIR);
    const land = estimateLandUse(await loadTerrain(HEIGHTS_FILE), await loadSoil(SOIL_FILE), data);
    const useAt = (east: number, north: number) =>
        land.uses[
            Math.floor((5_682_520 - north) / land.cell) * land.columns + Math.floor((east - 359_576) / land.cell)
        ];

    it('keeps the assumed amounts', () => {
        expect(land.shares.wood).toBeCloseTo(data.period.woodShare, 2);
        const hectares = land.shares.arable * land.uses.length * (land.cell ** 2 / 10_000);
        expect(hectares).toBeCloseTo(land.farms * data.period.arablePerFarm, -1);
        expect(Object.values(land.shares).reduce((sum, share) => sum + share)).toBeCloseTo(1);
    });

    it('puts woods into the Osterholz and meadows next to the Düssel', () => {
        expect(useAt(363_600, 5_677_700)).toBe('wood');
        expect(useAt(363_697, 5_680_190)).toBe('meadow');
    });
});

describe('geometry', () => {
    const square = [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
    ];

    it('knows what is inside a ring', () => {
        expect(inside({ x: 5, y: 5 }, square)).toBe(true);
        expect(inside({ x: 15, y: 5 }, square)).toBe(false);
    });

    it('measures the distance to segments and points', () => {
        expect(toLines({ x: 5, y: 13 }, [square])).toBe(3);
        expect(toPoints({ x: 13, y: 14 }, square)).toBe(5);
        expect(toPoints({ x: 0, y: 0 }, [])).toBe(Infinity);
    });
});
