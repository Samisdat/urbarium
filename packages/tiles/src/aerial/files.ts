import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { DATA_DIR, fingerprint } from '../fingerprint.ts';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const AERIAL_DIR = local('../../../website/public/aerial');
export const RENDERER = local('./renderer.cpp');
export const AERIAL_FINGERPRINT = `${AERIAL_DIR}/fingerprint.txt`;

/** Changes whenever something changes that the aerial view is made of. */
export function aerialFingerprint(): string {
    const hash = createHash('sha256').update(fingerprint());
    const scenes = readdirSync(`${DATA_DIR}/scenes`, { recursive: true, encoding: 'utf8' })
        .filter(file => file.endsWith('.json'))
        .toSorted();
    for (const file of scenes) hash.update(file).update(readFileSync(`${DATA_DIR}/scenes/${file}`));
    for (const file of [RENDERER, local('./numbers.ts')]) hash.update(readFileSync(file));
    return hash.digest('hex');
}
