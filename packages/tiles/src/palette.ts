import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { formatHex } from 'culori';

export const TOKENS_FILE = fileURLToPath(new URL('../../color-scheme/generated/tokens.css', import.meta.url));

/** Replaces var(--token) by the colours the website uses (ADR 0005), because the renderer knows no variables. */
export function resolveTokens(svg: string): string {
    const css = readFileSync(TOKENS_FILE, 'utf8');
    return svg.replaceAll(/var\((--[a-z-]+)\)/g, (_, name: string) => {
        const color = formatHex(new RegExp(`${name}: ([^;]+);`).exec(css)?.[1]);
        if (color === undefined) throw new Error(`token ${name} is missing`);
        return color;
    });
}
