import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { loadDataset } from '@urbarium/data';
import {
    FINISHED,
    intersect,
    OVERVIEW_LEVEL,
    resolutionOf,
    SHOWN,
    TILE_LEVELS,
    TILE_SIZE,
    tileBounds,
    tilePath,
} from '@urbarium/grid';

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
import { loadTerrain, reaches, SQUARE } from '../src/heights.ts';
import { estimateLandUse, sharesOf } from '../src/landuse.ts';
import { estimateOverview } from '../src/overview.ts';
import { countPeople } from '../src/population.ts';
import { cutTiles, lay, toImage } from '../src/render.ts';
import { loadSoil } from '../src/soil-hints.ts';

import type { Drawing, Ground } from '../src/ground.ts';
import type { RawTile } from '../src/render.ts';

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const terrain = await loadTerrain(HEIGHTS_FILE);
const soil = await loadSoil(SOIL_FILE);
const details = FINISHED.map(area => {
    if (!reaches(terrain, area)) {
        throw new Error(`Für ${area.west}-${area.south} fehlen feine Höhen, siehe packages/tiles/input/README.md`);
    }
    return { area, land: estimateLandUse(terrain, soil, data, area) };
});
const percent = (share: number) => Math.round(share * 100);
const { wood, arable, meadow, pasture } = sharesOf(details);
const summary = {
    wood: percent(wood),
    arable: percent(arable),
    meadow: percent(meadow),
    pasture: percent(pasture),
    farms: details.reduce((sum, { land }) => sum + land.farms, 0),
    residents: countPeople(data, FINISHED),
};
mkdirSync(dirname(LAND_USE_FILE), { recursive: true });
writeFileSync(LAND_USE_FILE, `${JSON.stringify(summary, null, 2).replace(/\[\s+(\d+),\s+(\d+)\s+\]/, '[$1, $2]')}\n`);
rmSync(TILES_DIR, { recursive: true, force: true });

let bytes = 0;
let count = 0;
async function save(level: number, tile: RawTile) {
    const file = join(TILES_DIR, tilePath({ level, ...tile }));
    const image = await toImage(tile);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, image);
    bytes += image.length;
    count++;
}

/** Tiles on each side of a block. The whole square at once would need more than 10 GB of memory. */
const BLOCK = 4;
/** Areas up to this many tiles across are drawn in one piece. */
const WHOLE = 6;

function* blocksOf({ block, columns, rows }: Drawing): Generator<Ground> {
    for (let row = 0; row < rows; row += BLOCK) {
        for (let column = 0; column < columns; column += BLOCK) {
            yield block([column, Math.min(columns, column + BLOCK) - 1], [row, Math.min(rows, row + BLOCK) - 1]);
        }
    }
}

const square = await loadTerrain(SQUARE_FILE, SQUARE);
const overview = estimateOverview(square, soil, data, details);
for (let level: number = TILE_LEVELS.min; level <= OVERVIEW_LEVEL; level++) {
    for (const ground of blocksOf(drawLevel(level, SHOWN, square, data, overview))) {
        for (const tile of await cutTiles(ground)) await save(level, tile);
    }
}

const isShared = (level: number, { column, row }: RawTile) =>
    FINISHED.filter(area => intersect(area, tileBounds({ level, column, row })) !== undefined).length > 1;

async function* fineTiles(level: number): AsyncGenerator<RawTile> {
    // Backwards, because the first entry of the list wins.
    for (const { area, land } of details.toReversed()) {
        const extent = Math.max(area.east - area.west, area.north - area.south);
        const isSmall = extent <= WHOLE * TILE_SIZE * resolutionOf(level);
        const grounds = isSmall
            ? [drawGround(level, area, terrain, data, land)]
            : blocksOf(drawLevel(level, area, terrain, data, land));
        for (const ground of grounds) yield* await cutTiles(ground);
    }
}

for (let level = OVERVIEW_LEVEL + 1; level <= TILE_LEVELS.max; level++) {
    /** Tiles that several areas share wait here until all of them are drawn. */
    const shared = new Map<string, RawTile>();
    for await (const tile of fineTiles(level)) {
        const path = tilePath({ level, ...tile });
        const lower = shared.get(path);
        if (!isShared(level, tile)) await save(level, tile);
        else shared.set(path, lower === undefined ? tile : lay(tile, lower));
    }
    for (const tile of shared.values()) await save(level, tile);
}
writeFileSync(FINGERPRINT_FILE, `${fingerprint()}\n`);
process.stdout.write(`${count} Kacheln, ${(bytes / 1e6).toFixed(1)} MB\n`);
