import { readFileSync } from 'node:fs';

import { wcagContrast } from 'culori';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../generated/tokens.css', import.meta.url), 'utf8');
const tokens = new Map([...css.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value]));

const surfaces = ['surface-map', 'surface-card'];
const texts = [...tokens.keys()].filter(name => name.startsWith('ink-') || name.startsWith('text-'));

function color(name: string): string {
    const value = tokens.get(name);
    if (value === undefined) throw new Error(`token ${name} is missing`);
    return value;
}

describe('contrast (WCAG 2.2 AA, ADR 0003)', () => {
    it('finds the ink and text tokens', () => {
        expect(texts.length).toBeGreaterThanOrEqual(11);
    });

    it.each(surfaces.flatMap(surface => texts.map(text => [text, surface] as const)))('%s on %s', (text, surface) => {
        expect(wcagContrast(color(text), color(surface))).toBeGreaterThanOrEqual(4.5);
    });
});
