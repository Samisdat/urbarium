import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { TILE_LEVELS, tilePath } from '@urbarium/grid';

import { DATA_DIR, fingerprint, FINGERPRINT_FILE, HEIGHTS_FILE, LAND_USE_FILE, TILES_DIR } from '../src/fingerprint.ts';
import { drawGround } from '../src/ground.ts';
import { loadTerrain } from '../src/heights.ts';
import { estimateLandUse } from '../src/landuse.ts';
import { countPeople } from '../src/population.ts';
import { renderTiles } from '../src/render.ts';

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const terrain = await loadTerrain(HEIGHTS_FILE);
const land = estimateLandUse(terrain, data);
const percent = (share: number) => Math.round(share * 100);
const { wood, arable, meadow, pasture } = land.shares;
const summary = {
    wald: percent(wood),
    acker: percent(arable),
    wiese: percent(meadow),
    weideUndHeide: percent(pasture),
    hoefe: land.farms,
    einwohner: countPeople(data),
};
mkdirSync(dirname(LAND_USE_FILE), { recursive: true });
writeFileSync(LAND_USE_FILE, `${JSON.stringify(summary, null, 2).replace(/\[\s+(\d+),\s+(\d+)\s+\]/, '[$1, $2]')}\n`);
rmSync(TILES_DIR, { recursive: true, force: true });

let bytes = 0;
let count = 0;
for (let level = TILE_LEVELS.min; level <= TILE_LEVELS.max; level++) {
    for (const { column, row, image } of await renderTiles(drawGround(level, terrain, data, land))) {
        const file = join(TILES_DIR, tilePath({ level, column, row }));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, image);
        bytes += image.length;
        count++;
    }
}
writeFileSync(FINGERPRINT_FILE, `${fingerprint()}\n`);
process.stdout.write(`${count} Kacheln, ${(bytes / 1e6).toFixed(1)} MB\n`);
