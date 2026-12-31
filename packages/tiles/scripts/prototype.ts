import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';

import * as motifs from '../src/embroidery/index.ts';
import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from '../src/fingerprint.ts';
import { loadTerrain } from '../src/heights.ts';
import { estimateLandUse } from '../src/landuse.ts';
import { resolveTokens } from '../src/palette.ts';
import { loadSoil } from '../src/soil-hints.ts';

/** Input of the aerial prototype in prototypes/aerial. Goes away with it (#97). */
const FOLDER = fileURLToPath(new URL('../../../prototypes/aerial/input/', import.meta.url));
/** The cut-out around Düssel, Schöller and Gruiten with a margin. */
const AREA = { west: 359_300, east: 365_300, south: 5_676_100, north: 5_682_800 };

const isNear = (east: number, north: number) =>
    east > AREA.west && east < AREA.east && north > AREA.south && north < AREA.north;

const data = loadDataset(DATA_DIR);
const land = estimateLandUse(await loadTerrain(HEIGHTS_FILE), await loadSoil(SOIL_FILE), data, COVERAGE);
const scene = {
    land,
    farms: data.farms,
    places: data.places
        .filter(({ east, north }) => isNear(east, north))
        .map(({ id, name, kind, east, north }) => ({ id, name, kind, x: east, y: north })),
    lines: data.lines.filter(({ points }) => points.some(([east, north]) => isNear(east, north))),
};
const drawings = {
    defs: motifs.DEFS,
    church: motifs.church(),
    hall: motifs.hall(),
    tower: motifs.tower(),
    ruin: motifs.ruin(),
    cottage: motifs.cottage('cream'),
    barn: motifs.cottage('buff'),
    tree: motifs.tree('weld', 'ochre', 'madder'),
    tree2: motifs.tree('verdigris', 'ochre', 'madder'),
    ink: 'var(--yarn-iron-gall)',
    map: 'var(--surface-map)',
    card: 'var(--surface-card)',
    woad: 'var(--yarn-woad)',
    verd: 'var(--yarn-verdigris)',
    weld: 'var(--yarn-weld)',
    ochre: 'var(--yarn-ochre)',
    madder: 'var(--yarn-madder)',
    buff: 'var(--yarn-ochre)',
};

mkdirSync(FOLDER, { recursive: true });
writeFileSync(`${FOLDER}scene.json`, JSON.stringify(scene));
writeFileSync(
    `${FOLDER}motifs.json`,
    JSON.stringify(Object.fromEntries(Object.entries(drawings).map(([name, svg]) => [name, resolveTokens(svg)])))
);
