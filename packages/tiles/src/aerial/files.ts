import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { DATA_DIR, fingerprint } from '../fingerprint.ts';

import type { Bounds } from '@urbarium/grid';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const AERIAL_DIR = local('../../../website/public/aerial');
export const RENDERER = local('./renderer.cpp');
export const AERIAL_FINGERPRINT = `${AERIAL_DIR}/fingerprint.txt`;

/** Land around the scene, so the oblique view has no edge: metres to every side of the middle, and per pixel. */
export const FAR = { reach: 1280, metres: 2, heights: 16 } as const;

export function farBounds({ west, east, south, north }: Bounds): Bounds {
    const [x, y] = [(west + east) / 2, (south + north) / 2];
    return { west: x - FAR.reach, east: x + FAR.reach, south: y - FAR.reach, north: y + FAR.reach };
}

/** Changes whenever something changes that the aerial view is made of. */
export function aerialFingerprint(): string {
    const hash = createHash('sha256').update(fingerprint());
    const scenes = readdirSync(`${DATA_DIR}/scenes`, { recursive: true, encoding: 'utf8' })
        .filter(file => file.endsWith('.json'))
        .toSorted();
    for (const file of scenes) hash.update(file).update(readFileSync(`${DATA_DIR}/scenes/${file}`));
    for (const folder of ['furlongs', 'grounds'])
        for (const file of readdirSync(`${DATA_DIR}/${folder}`).toSorted())
            hash.update(file).update(readFileSync(`${DATA_DIR}/${folder}/${file}`));
    for (const file of [RENDERER, local('./numbers.ts')]) hash.update(readFileSync(file));
    return hash.digest('hex');
}
