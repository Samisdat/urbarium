import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { COVERAGE, OVERVIEW_LEVEL, SHOWN, TILE_LEVELS, tilePath } from '@urbarium/grid';

import {
    DATA_DIR,
    fingerprint,
    FINGERPRINT_FILE,
    HEIGHTS_FILE,
    LAND_USE_FILE,
    SOIL_FILE,
    SQUARE_FILE,
    TILES_DIR,
} from '../src/fingerprint.ts';
import { drawGround, drawLevel } from '../src/ground.ts';
import { loadTerrain, SQUARE } from '../src/heights.ts';
import { estimateLandUse } from '../src/landuse.ts';
import { estimateOverview } from '../src/overview.ts';
import { countPeople } from '../src/population.ts';
import { renderTiles } from '../src/render.ts';
import { loadSoil } from '../src/soil-hints.ts';

import type { Ground } from '../src/ground.ts';

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const terrain = await loadTerrain(HEIGHTS_FILE);
const soil = await loadSoil(SOIL_FILE);
const land = estimateLandUse(terrain, soil, data);
const percent = (share: number) => Math.round(share * 100);
const { wood, arable, meadow, pasture } = land.shares;
const summary = {
    wood: percent(wood),
    arable: percent(arable),
    meadow: percent(meadow),
    pasture: percent(pasture),
    farms: land.farms,
    residents: countPeople(data),
};
mkdirSync(dirname(LAND_USE_FILE), { recursive: true });
writeFileSync(LAND_USE_FILE, `${JSON.stringify(summary, null, 2).replace(/\[\s+(\d+),\s+(\d+)\s+\]/, '[$1, $2]')}\n`);
rmSync(TILES_DIR, { recursive: true, force: true });

let bytes = 0;
let count = 0;
async function save(level: number, ground: Ground) {
    for (const { column, row, image } of await renderTiles(ground)) {
        const file = join(TILES_DIR, tilePath({ level, column, row }));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, image);
        bytes += image.length;
        count++;
    }
}

/** Tiles on each side of a block. The whole square at once would need more than 10 GB of memory. */
const BLOCK = 4;

const hasOverview = SHOWN !== COVERAGE;
if (hasOverview) {
    const square = await loadTerrain(SQUARE_FILE, SQUARE);
    const overview = estimateOverview(square, soil, data, land);
    for (let level: number = TILE_LEVELS.min; level <= OVERVIEW_LEVEL; level++) {
        const { block, columns, rows } = drawLevel(level, SHOWN, square, data, overview);
        for (let row = 0; row < rows; row += BLOCK) {
            for (let column = 0; column < columns; column += BLOCK) {
                await save(
                    level,
                    block([column, Math.min(columns, column + BLOCK) - 1], [row, Math.min(rows, row + BLOCK) - 1])
                );
            }
        }
    }
}
for (let level = hasOverview ? OVERVIEW_LEVEL + 1 : TILE_LEVELS.min; level <= TILE_LEVELS.max; level++) {
    await save(level, drawGround(level, terrain, data, land));
}
writeFileSync(FINGERPRINT_FILE, `${fingerprint()}\n`);
process.stdout.write(`${count} Kacheln, ${(bytes / 1e6).toFixed(1)} MB\n`);
