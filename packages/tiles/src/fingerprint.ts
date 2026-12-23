import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { TOKENS_FILE } from './palette.ts';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const HEIGHTS_FILE = local('../input/heights.png');
export const TILES_DIR = local('../../website/public/tiles');
export const FINGERPRINT_FILE = `${TILES_DIR}/fingerprint.txt`;

export const DATA_DIR = local('../../../daten');

const dataFiles = ['flaechen', 'linien', 'orte'].flatMap(folder =>
    readdirSync(`${DATA_DIR}/${folder}`)
        .sort()
        .map(file => `${DATA_DIR}/${folder}/${file}`)
);

const INPUTS = [
    ...dataFiles,
    HEIGHTS_FILE,
    TOKENS_FILE,
    ...['geometry', 'ground', 'heights', 'palette', 'random', 'render'].map(name => local(`./${name}.ts`)),
    ...['land', 'stitch'].map(name => local(`./embroidery/${name}.ts`)),
    ...['extent', 'path', 'tiles'].map(name => local(`../../grid/src/${name}.ts`)),
];

/** Changes whenever something changes that the tiles are made of. */
export function fingerprint(): string {
    const hash = createHash('sha256');
    for (const file of INPUTS) hash.update(readFileSync(file));
    return hash.digest('hex');
}
