import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { contradictions } from './finding.ts';
import { loadDataset } from './load.ts';

import type { UsageFinding } from './finding.ts';

const MENTION = '## Nennung 1300\n\n- source: test\n- page: 1\n\nEine Aussage.\n';
const SPOT = '- east: 364000\n- north: 5680000\n- level: belegt\n- reason: Test\n';
const ORCHARD = `---\nname: Obstwiese\nusage: obst\neffect: ist\nprecision:\n  '1300': { resolution: ort }\n---\n\n## Lage\n\n${SPOT}- radius: 60\n\n${MENTION}`;
const HORSES = `---\nname: Pferde am Hof\nactivity: pferdezucht\nprecision:\n  '1300': { resolution: ort }\n---\n\n## Lage\n\n- place: hof\n\n${MENTION}`;
const RULE =
    '---\nname: Pferdezucht\nusage: weide\nhectares: 20\nradius: 1000\nsources: []\nmethod: wald\n---\n\n## Begründung\n\nEine Annahme.\n';

let root = '';
const write = (path: string, content: string) => writeFileSync(join(root, path), content);

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'urbarium-'));
    for (const folder of ['sources', 'places', 'findings', 'rules']) mkdirSync(join(root, folder));
    cpSync(new URL('../../../data/periods', import.meta.url), join(root, 'periods'), { recursive: true });
    mkdirSync(join(root, 'methods'));
    writeFileSync(
        join(root, 'methods/wald.md'),
        '---\ntitle: Wald\nsummary: Test\nsources: []\nadrs: []\n---\n\n# Wald\n'
    );
    cpSync(new URL('../../../data/sources/bork-1998.md', import.meta.url), join(root, 'sources/bork-1998.md'));
    write(
        'sources/test.md',
        '---\ntitle: Test\nyear: 1300\nlicence: nur-fakten\nkind: forschung\nlink: https://example.org\n---\n'
    );
    write(
        'places/hof.md',
        `---\nname: Hof\nkind: hof\nstatements:\n  position:\n    ground: bau\n    sources: [test]\nprecision:\n  '1300': { resolution: anlage }\n---\n\n## Lage\n\n${SPOT}\n${MENTION}`
    );
    write('rules/pferdezucht.md', RULE);
});
afterEach(() => rmSync(root, { recursive: true }));

describe('findings', () => {
    it('reads a use of the land, but only as a hint until someone has checked it', () => {
        write('findings/obstwiese.md', ORCHARD);
        const { findings, errors } = loadDataset(root);
        expect(errors).toEqual([]);
        expect(findings.usages[0]).toMatchObject({ usage: 'obst', excluded: false, radius: 60, level: 'vermutet' });
    });

    it('connects an activity with its place and its rule', () => {
        write('findings/pferde.md', HORSES);
        const { findings, errors } = loadDataset(root);
        expect(errors).toEqual([]);
        expect(findings.activities[0]).toMatchObject({ east: 364_000, rule: { usage: 'weide', hectares: 20 } });
    });

    it.each([
        ['an unknown place', HORSES.replace('place: hof', 'place: fehlt')],
        ['an activity without a rule', HORSES.replace('pferdezucht', 'imkerei')],
        ['an unknown use', ORCHARD.replace('usage: obst', 'usage: weinberg')],
        ['an unknown source', ORCHARD.replace('source: test', 'source: fehlt')],
        ['a mention without its precision', ORCHARD.replace("'1300'", "'1301'")],
        ['a finding without a mention', ORCHARD.replace(MENTION, '')],
    ])('rejects %s', (_, finding) => {
        write('findings/kaputt.md', finding);
        expect(loadDataset(root).errors).toHaveLength(1);
    });

    it('rejects a rule without reasons', () => {
        write('rules/pferdezucht.md', RULE.replace('Eine Annahme.', ''));
        expect(loadDataset(root).errors[0]).toContain('Begründung');
    });
});

describe('contradictions', () => {
    const wood: UsageFinding = {
        id: 'wald',
        name: 'Wald',
        east: 0,
        north: 0,
        level: 'belegt',
        usage: 'wald',
        excluded: false,
        radius: 50,
    };
    const orchard: UsageFinding = { ...wood, id: 'obst', usage: 'obst', east: 60 };

    it('names both findings that claim the same spot', () => {
        expect(contradictions([wood, orchard])).toEqual([expect.stringMatching(/wald.*obst/)]);
        expect(contradictions([wood, { ...wood, id: 'kein-wald', excluded: true }])).toHaveLength(1);
    });

    it('knows that a coppice is a wood, but not every wood a coppice', () => {
        const coppice: UsageFinding = { ...wood, id: 'niederwald', usage: 'niederwald' };
        expect(contradictions([wood, coppice])).toEqual([]);
        expect(contradictions([wood, { ...coppice, excluded: true }])).toEqual([]);
        expect(contradictions([{ ...wood, excluded: true }, coppice])).toHaveLength(1);
        expect(contradictions([coppice, { ...wood, id: 'hutewald', usage: 'hutewald' }])).toHaveLength(1);
    });

    it('accepts neighbours, hints and an exclusion that fits', () => {
        expect(contradictions([wood, { ...orchard, east: 100 }])).toEqual([]);
        expect(contradictions([wood, { ...orchard, level: 'erschlossen' }])).toEqual([]);
        expect(contradictions([orchard, { ...wood, excluded: true }])).toEqual([]);
    });
});
