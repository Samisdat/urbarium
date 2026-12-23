import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { formatHex, interpolate } from 'culori';

import type { Yarn } from './stitches.ts';

export interface Thread {
    base: string;
    shadow: string;
    shine: string;
}

export const TOKENS_FILE = fileURLToPath(new URL('../../color-scheme/generated/tokens.css', import.meta.url));

/** Reads the yarn colours from the same tokens the website uses (ADR 0005). */
export function loadPalette(): Record<Yarn, Thread> {
    const css = readFileSync(TOKENS_FILE, 'utf8');
    const thread = (name: Yarn): Thread => {
        const base = new RegExp(`--yarn-${name}: ([^;]+);`).exec(css)?.[1];
        if (base === undefined) throw new Error(`token --yarn-${name} is missing`);
        const towards = (other: string, amount: number) => formatHex(interpolate([base, other], 'oklab')(amount));
        return { base: towards('black', 0), shadow: towards('black', 0.35), shine: towards('white', 0.32) };
    };
    return { weld: thread('weld'), ochre: thread('ochre'), verdigris: thread('verdigris'), woad: thread('woad') };
}
