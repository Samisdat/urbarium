import { Resvg } from '@resvg/resvg-js';
import { loadDataset } from '@urbarium/data';
import { COVERAGE, EXTENT, TILE_SIZE } from '@urbarium/grid';
import { beforeAll, describe, expect, it } from 'vitest';

import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from './fingerprint.ts';
import { drawLevel } from './ground.ts';
import { loadTerrain } from './heights.ts';
import { estimateLandUse } from './landuse.ts';
import { estimateOverview } from './overview.ts';
import { resolveTokens } from './palette.ts';
import { loadSoil } from './soil-hints.ts';

import type { Ground } from './ground.ts';
import type { Terrain } from './heights.ts';
import type { Soil } from './soil-hints.ts';
import type { Dataset } from '@urbarium/data';

/** The estimate covers the whole square. On the machines of GitHub it takes longer than the usual 5 seconds. */
const PATIENCE = { timeout: 20_000 };

/** The real square. Its land use takes seconds, so both tests share one estimate. */
let real: { terrain: Terrain; data: Dataset; land: ReturnType<typeof estimateLandUse> };

beforeAll(async () => {
    const terrain = await loadTerrain(HEIGHTS_FILE);
    const data = loadDataset(DATA_DIR);
    real = { terrain, data, land: estimateLandUse(terrain, await loadSoil(SOIL_FILE), data, COVERAGE) };
});

const pixelsOf = ({ svg }: Ground) =>
    new Resvg(resolveTokens(svg), { font: { loadSystemFonts: false } }).render().pixels;

describe('drawLevel', () => {
    it('leaves no seam between two blocks', () => {
        const { terrain, data, land } = real;
        const { block } = drawLevel(4, COVERAGE, terrain, data, land);
        const both = pixelsOf(block([0, 1], [0, 0]));
        const right = pixelsOf(block([1, 1], [0, 0]));

        let different = 0;
        for (let row = 0; row < TILE_SIZE; row++) {
            for (let column = 0; column < TILE_SIZE; column++) {
                const a = (row * 2 * TILE_SIZE + TILE_SIZE + column) * 4;
                const b = (row * TILE_SIZE + column) * 4;
                if ([0, 1, 2, 3].some(channel => Math.abs((both[a + channel] ?? 0) - (right[b + channel] ?? 0)) > 40)) {
                    different++;
                }
            }
        }
        expect(different / TILE_SIZE ** 2).toBeLessThan(0.0005);
    });
});

describe('estimateOverview', () => {
    /** Flat in the west, a steep slope in the east. */
    const cell = 200;
    const size = 301;
    const heights = Float64Array.from({ length: size * size }, (_, index) => Math.max(0, (index % size) - 200) * 60);
    const terrain = {
        heights,
        width: size,
        height: size,
        softness: 1,
        positionOf: (column: number, row: number): [number, number] => [
            EXTENT.west + column * cell,
            EXTENT.north - row * cell,
        ],
    };

    /** Good soil, except for a poor patch and a wet one in the plain. */
    const soil: Soil = (x, y) => {
        const isNear = (east: number, north: number) => Math.max(Math.abs(x - east), Math.abs(y - north)) < 2000;
        return {
            poor: isNear(345_000, 5_660_000) ? 1 : 0,
            wet: isNear(352_000, 5_660_000) ? 1 : 0,
            waterlogged: 0,
        };
    };

    it('puts woods on slopes and meadows next to rivers, and invents no fields', PATIENCE, () => {
        const { data, land: detail } = real;
        const details = [{ area: COVERAGE, land: detail }];
        const { uses, columns, cell: metres } = estimateOverview(terrain as never, soil, data, details);
        const useAt = (east: number, north: number) =>
            uses[Math.floor((EXTENT.north - north) / metres) * columns + Math.floor((east - EXTENT.west) / metres)];

        const [rhine] = data.lines.filter(({ id }) => id === 'rhein');
        const [east, north] = rhine?.points[10] ?? [0, 0];
        expect(useAt(east, north)).toBe('meadow');
        expect(useAt(340_000, 5_650_000)).toBeUndefined();

        // Flat land on purpose: without the iron works nothing would grow there.
        const [iron] = data.findings.activities.filter(({ id }) => id === 'eisen-struenken');
        expect(useAt(iron?.east ?? 0, iron?.north ?? 0)).toBe('wood');

        // The plain has its own share of woods, and they take the poor soil first.
        expect(useAt(345_000, 5_660_000)).toBe('wood');
        expect(useAt(352_000, 5_660_000)).toBe('meadow');
        const outside = uses.filter((_, index) => (index % columns) * metres + EXTENT.west > COVERAGE.east);
        expect(outside).toContain('wood');
        expect(outside).not.toContain('arable');
    });
});
