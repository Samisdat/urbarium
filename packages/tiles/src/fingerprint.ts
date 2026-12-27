import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { loadDataset } from '@urbarium/data';
import { COVERAGE, SHOWN } from '@urbarium/grid';

import { TOKENS_FILE } from './palette.ts';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const HEIGHTS_FILE = local('../input/heights.png');
/** Made by `download hoehen`, only needed when SHOWN is larger than COVERAGE. */
export const SQUARE_FILE = local('../input/heights-square.png');
/** Made by `download boden`. */
export const SOIL_FILE = local('../input/soil.png');
/** Made by `download boden`, for the brooks of `streams`. */
export const VALLEY_FILE = local('../input/valleys.png');
export const TILES_DIR = local('../../website/public/tiles');
export const DATA_DIR = local('../../../data');
export const LAND_USE_FILE = `${DATA_DIR}/estimates/land-use.json`;
export const FINGERPRINT_FILE = `${TILES_DIR}/fingerprint.txt`;

const dataFiles = ['areas', 'farms', 'findings', 'lines', 'periods', 'places', 'rules'].flatMap(folder =>
    (existsSync(`${DATA_DIR}/${folder}`) ? readdirSync(`${DATA_DIR}/${folder}`) : [])
        .sort()
        .map(file => `${DATA_DIR}/${folder}/${file}`)
);

const INPUTS = [
    ...dataFiles,
    HEIGHTS_FILE,
    SOIL_FILE,
    ...(SHOWN === COVERAGE ? [] : [SQUARE_FILE]),
    TOKENS_FILE,
    ...[
        'evidence',
        'fields',
        'geometry',
        'ground',
        'heights',
        'landuse',
        'overview',
        'palette',
        'pieces',
        'plain',
        'population',
        'random',
        'render',
        'soil-cell',
        'soil-hints',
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
