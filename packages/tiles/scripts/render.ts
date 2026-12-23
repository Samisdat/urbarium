import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { COVERAGE, TILE_LEVELS, tilePath, tilesIn } from '@urbarium/grid';

import { fingerprint, FINGERPRINT_FILE, HEIGHTS_FILE, TILES_DIR } from '../src/fingerprint.ts';
import { loadTerrain } from '../src/heights.ts';
import { loadPalette } from '../src/palette.ts';
import { renderTile } from '../src/render.ts';
import { stitchesFor } from '../src/stitches.ts';

const terrain = await loadTerrain(HEIGHTS_FILE);
const palette = loadPalette();
rmSync(TILES_DIR, { recursive: true, force: true });

let bytes = 0;
let count = 0;
for (let level = TILE_LEVELS.min; level <= TILE_LEVELS.max; level++) {
    for (const tile of tilesIn(COVERAGE, level)) {
        const image = await renderTile(stitchesFor(tile, terrain), palette);
        const file = join(TILES_DIR, tilePath(tile));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, image);
        bytes += image.length;
        count++;
    }
}
writeFileSync(FINGERPRINT_FILE, `${fingerprint()}\n`);
process.stdout.write(`${count} Kacheln, ${(bytes / 1e6).toFixed(1)} MB\n`);
