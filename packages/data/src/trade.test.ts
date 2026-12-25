import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';

const SOURCE =
    '---\ntitle: Test\nyear: 1893\nlicence: gemeinfrei\nkind: zeitquelle\nlink: https://example.org\ndied: 1900\n---\n';
const TRADE = `---
name: Teststahl
kind: geschaeft
merchants: [Soest]
goods: [Stahl]
seenAt: Lincoln
direction: einfuhr
precision:
  '1316': { resolution: ort }
---

## Nennung 1316

- source: test
- page: 8

Zwölf Fass werden beschlagnahmt.
`;

let root = '';
beforeEach(() => {
    root = join(mkdtempSync(join(tmpdir(), 'urbarium-')), 'data');
    for (const folder of ['sources', 'trade']) mkdirSync(join(root, folder), { recursive: true });
    cpSync(new URL('../../../data/periods', import.meta.url), join(root, 'periods'), { recursive: true });
    mkdirSync(join(root, 'methods'));
    writeFileSync(
        join(root, 'methods/wald.md'),
        '---\ntitle: Wald\nsummary: Test\nsources: []\nadrs: []\n---\n\n# Wald\n'
    );
    for (const id of ['bork-1998', 'test']) writeFileSync(join(root, `sources/${id}.md`), SOURCE);
});
afterEach(() => rmSync(dirname(root), { recursive: true }));

describe('trade', () => {
    const load = (trade: string) => {
        writeFileSync(join(root, 'trade/teststahl.md'), trade);
        return loadDataset(root);
    };

    it('reads who, what and where, and leaves the mention unchecked', () => {
        const { trade, errors } = load(TRADE);
        expect(errors).toEqual([]);
        expect(trade[0]).toMatchObject({
            id: 'teststahl',
            merchants: ['Soest'],
            goods: ['Stahl'],
            seenAt: 'Lincoln',
            mentions: [{ year: 1316, verified: false }],
        });
    });

    it('accepts a rule without merchants', () => {
        expect(load(TRADE.replace('geschaeft', 'recht').replace('[Soest]', '[]')).errors).toEqual([]);
    });

    it.each([
        ['a deal without merchants', TRADE.replace('[Soest]', '[]')],
        ['a direction without a place', TRADE.replace('seenAt: Lincoln\n', '')],
        ['an unknown source', TRADE.replace('source: test', 'source: fehlt')],
        ['a mention without its precision', TRADE.replace("'1316'", "'1317'")],
        ['a route', TRADE.replace('goods:', 'route: Rhein\ngoods:')],
        ['an unknown place', TRADE.replace('goods:', 'places: [fehlt]\ngoods:')],
        ['a lord', TRADE.replace('- page: 8', '- page: 8\n- lord: stift')],
    ])('rejects %s', (_, trade) => {
        expect(load(trade).errors.length).toBeGreaterThan(0);
    });
});
