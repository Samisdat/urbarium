import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { TOKENS_FILE } from './palette.ts';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const HEIGHTS_FILE = local('../input/heights.png');
export const TILES_DIR = local('../../website/public/tiles');
export const FINGERPRINT_FILE = `${TILES_DIR}/fingerprint.txt`;

const INPUTS = [
    HEIGHTS_FILE,
    TOKENS_FILE,
    ...['heights', 'palette', 'random', 'render', 'stitches'].map(name => local(`./${name}.ts`)),
    ...['extent', 'tiles'].map(name => local(`../../grid/src/${name}.ts`)),
];

/** Changes whenever something changes that the tiles are made of. */
export function fingerprint(): string {
    const hash = createHash('sha256');
    for (const file of INPUTS) hash.update(readFileSync(file));
    return hash.digest('hex');
}
