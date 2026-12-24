import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { loadDataset } from '@urbarium/data';

import { TOKENS_FILE } from './palette.ts';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const HEIGHTS_FILE = local('../input/heights.png');
export const TILES_DIR = local('../../website/public/tiles');
export const DATA_DIR = local('../../../daten');
export const LAND_USE_FILE = `${DATA_DIR}/schaetzung/landnutzung.json`;
export const FINGERPRINT_FILE = `${TILES_DIR}/fingerprint.txt`;

const dataFiles = ['befunde', 'flaechen', 'hoefe', 'linien', 'orte', 'regeln', 'zeitschnitte'].flatMap(folder =>
    (existsSync(`${DATA_DIR}/${folder}`) ? readdirSync(`${DATA_DIR}/${folder}`) : [])
        .sort()
        .map(file => `${DATA_DIR}/${folder}/${file}`)
);

const INPUTS = [
    ...dataFiles,
    HEIGHTS_FILE,
    TOKENS_FILE,
    ...[
        'evidence',
        'fields',
        'geometry',
        'ground',
        'heights',
        'landuse',
        'palette',
        'population',
        'random',
        'render',
    ].map(name => local(`./${name}.ts`)),
    ...['buildings', 'land', 'stitch'].map(name => local(`./embroidery/${name}.ts`)),
    ...['extent', 'path', 'tiles'].map(name => local(`../../grid/src/${name}.ts`)),
];

/** Changes whenever something changes that the tiles are made of. */
export function fingerprint(): string {
    const hash = createHash('sha256');
    for (const file of INPUTS) hash.update(readFileSync(file));
    // A verdict in solarsteinn turns a finding from a hint into ground. Verdicts on places do not touch the tiles.
    const { usages, activities } = loadDataset(DATA_DIR).findings;
    for (const { id, level } of [...usages, ...activities]) hash.update(`${id} ${level}`);
    return hash.digest('hex');
}
