import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';

import { DATA_DIR, HEIGHTS_FILE, SQUARE_FILE, VALLEY_FILE } from '../src/fingerprint.ts';
import { loadTerrain, SQUARE } from '../src/heights.ts';
import { loadRelief } from '../src/relief.ts';
import { findBrooks, knownWaters } from '../src/streams.ts';

/** Proposals only. A person names them, throws out the wrong ones and moves the rest to data/lines. */
const FOLDER = fileURLToPath(new URL('../download/baeche', import.meta.url));

const { lines } = loadDataset(DATA_DIR);
const relief = await loadRelief(VALLEY_FILE, await loadTerrain(HEIGHTS_FILE), await loadTerrain(SQUARE_FILE, SQUARE));
const brooks = findBrooks(relief, knownWaters(lines), COVERAGE);
rmSync(FOLDER, { recursive: true, force: true });
mkdirSync(FOLDER, { recursive: true });
for (const [index, points] of brooks.entries()) {
    const name = `Bach ${index + 1}`;
    const feature = {
        type: 'Feature',
        properties: {
            name,
            kind: 'bach',
            ground: 'annahme',
            sources: ['geobasis-dgm', 'bodenkarte-bk50'],
            method: 'baeche',
            reason: 'Lauf aus den heutigen Höhen und den Talböden der Bodenkarte berechnet, noch mit keiner alten Karte verglichen. Der Name ist eine Behelfsbezeichnung.',
        },
        geometry: { type: 'LineString', coordinates: points.map(({ x, y }) => [Math.round(x), Math.round(y)]) },
    };
    writeFileSync(join(FOLDER, `bach-${index + 1}.geojson`), `${JSON.stringify(feature, null, 4)}\n`);
}
process.stdout.write(`${brooks.length} Vorschläge in ${FOLDER}\n`);
