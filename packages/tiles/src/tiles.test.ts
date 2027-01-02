import { readFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE, FINISHED, TILE_SIZE } from '@urbarium/grid';
import { describe, expect, it } from 'vitest';

import { DATA_DIR, fingerprint, FINGERPRINT_FILE, HEIGHTS_FILE, SOIL_FILE } from './fingerprint.ts';
import { inside, toLines, toPoints } from './geometry.ts';
import { drawGround } from './ground.ts';
import { loadTerrain, reaches } from './heights.ts';
import { estimateLandUse, sharesOf } from './landuse.ts';
import { resolveTokens } from './palette.ts';
import { countPeople } from './population.ts';
import { cutTiles, lay } from './render.ts';
import { loadSoil } from './soil-hints.ts';

const soil = await loadSoil(SOIL_FILE);

describe('tiles', () => {
    it('are up to date (otherwise run: pnpm --filter @urbarium/tiles render)', () => {
        expect(readFileSync(FINGERPRINT_FILE, 'utf8').trim()).toBe(fingerprint());
    });
});

describe('drawGround', () => {
    // Drawing twice takes more than the usual five seconds on a slow machine of the CI.
    it('draws the same ground twice, on whole tiles and only with known colours', { timeout: 20_000 }, async () => {
        const terrain = await loadTerrain(HEIGHTS_FILE);
        const data = loadDataset(DATA_DIR);
        const land = estimateLandUse(terrain, soil, data, COVERAGE);
        const ground = drawGround(4, COVERAGE, terrain, data, land);
        expect(drawGround(4, COVERAGE, terrain, data, land).svg).toBe(ground.svg);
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
    const land = estimateLandUse(await loadTerrain(HEIGHTS_FILE), soil, data, COVERAGE);
    const shares = sharesOf([{ area: COVERAGE, land }]);
    const useAt = (east: number, north: number) =>
        land.uses[
            Math.floor((5_682_520 - north) / land.cell) * land.columns + Math.floor((east - 359_576) / land.cell)
        ];

    it('keeps the assumed amounts', () => {
        expect(shares.wood).toBeCloseTo(data.period.woodShare, 2);
        const hectares = shares.arable * land.uses.length * (land.cell ** 2 / 10_000);
        expect(hectares).toBeCloseTo(land.farms * data.period.arablePerFarm, -1);
        expect(Object.values(shares).reduce((sum, share) => sum + share)).toBeCloseTo(1);
    });

    it('counts ground and people once where two areas overlap', () => {
        const twice = { area: COVERAGE, land };
        expect(sharesOf([twice, twice])).toEqual(shares);
        expect(countPeople(data, [COVERAGE, COVERAGE])).toEqual(countPeople(data, [COVERAGE]));
        expect(countPeople(data, [])).toEqual([0, 0]);
    });

    it('puts woods into the Osterholz and meadows next to the Düssel', () => {
        expect(useAt(363_600, 5_677_700)).toBe('wood');
        expect(useAt(363_697, 5_680_190)).toBe('meadow');
    });
});

describe('finished areas', () => {
    it('all have fine heights', async () => {
        const terrain = await loadTerrain(HEIGHTS_FILE);
        for (const area of FINISHED) expect(reaches(terrain, area)).toBe(true);
        expect(reaches(terrain, { ...COVERAGE, east: 370_000 })).toBe(false);
    });

    /** One tile in one colour that covers it from `left` to `right`. */
    const plain = async (colour: string, left: number, right: number) => {
        const [tile] = await cutTiles({
            svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_SIZE}" height="${TILE_SIZE}"><path d="M0 0H${TILE_SIZE}V${TILE_SIZE}H0Z" fill="${colour}"/></svg>`,
            size: { width: TILE_SIZE, height: TILE_SIZE },
            frame: { left, top: 0, right, bottom: 5000 },
            origin: { column: 3, row: 4 },
        });
        if (tile === undefined) throw new Error('no tile');
        return tile;
    };

    it('meet on a shared tile, and the upper one wins', async () => {
        const west = await plain('#ff0000', -100, 600);
        const east = await plain('#0000ff', 500, 900);
        const colourAt = (x: number) => [...lay(west, east).pixels.subarray(x * 4, x * 4 + 4)];
        expect(colourAt(100)).toEqual([255, 0, 0, 255]);
        expect(colourAt(550)).toEqual([255, 0, 0, 255]);
        expect(colourAt(700)).toEqual([0, 0, 255, 255]);
        expect(colourAt(950)).toEqual([0, 0, 0, 0]);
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
