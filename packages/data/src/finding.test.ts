import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { contradictions } from './finding.ts';
import { loadDataset } from './load.ts';

import type { UsageFinding } from './finding.ts';

const MENTION = '## Nennung 1300\n\n- Quelle: test\n- Seite: 1\n\nEine Aussage.\n';
const SPOT = '- Ost: 364000\n- Nord: 5680000\n- Stufe: belegt\n- Begründung: Test\n';
const ORCHARD = `---\nname: Obstwiese\nnutzung: obst\nwirkung: ist\n---\n\n## Lage\n\n${SPOT}- Umkreis: 60\n\n${MENTION}`;
const HORSES = `---\nname: Pferde am Hof\ntaetigkeit: pferdezucht\n---\n\n## Lage\n\n- Ort: hof\n\n${MENTION}`;
const RULE =
    '---\nname: Pferdezucht\nnutzung: weide\nhektar: 20\numkreis: 1000\nquellen: []\n---\n\n## Begründung\n\nEine Annahme.\n';

let root = '';
const write = (path: string, content: string) => writeFileSync(join(root, path), content);

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'urbarium-'));
    for (const folder of ['quellen', 'orte', 'befunde', 'regeln']) mkdirSync(join(root, folder));
    cpSync(new URL('../../../daten/zeitschnitte', import.meta.url), join(root, 'zeitschnitte'), { recursive: true });
    cpSync(new URL('../../../daten/quellen/bork-1998.md', import.meta.url), join(root, 'quellen/bork-1998.md'));
    write('quellen/test.md', '---\ntitel: Test\njahr: 1300\nlizenz: nur-fakten\n---\n');
    write(
        'orte/hof.md',
        `---\nname: Hof\nart: hof\naussagen:\n  lage:\n    grund: bau\n    quellen: [test]\ngenauigkeit:\n  '1300': { raum: anlage }\n---\n\n## Lage\n\n${SPOT}\n${MENTION}`
    );
    write('regeln/pferdezucht.md', RULE);
});
afterEach(() => rmSync(root, { recursive: true }));

describe('findings', () => {
    it('reads a use of the land, but only as a hint until someone has checked it', () => {
        write('befunde/obstwiese.md', ORCHARD);
        const { findings, errors } = loadDataset(root);
        expect(errors).toEqual([]);
        expect(findings.usages[0]).toMatchObject({ usage: 'obst', excluded: false, radius: 60, level: 'vermutet' });
    });

    it('connects an activity with its place and its rule', () => {
        write('befunde/pferde.md', HORSES);
        const { findings, errors } = loadDataset(root);
        expect(errors).toEqual([]);
        expect(findings.activities[0]).toMatchObject({ east: 364_000, rule: { usage: 'weide', hectares: 20 } });
    });

    it.each([
        ['an unknown place', HORSES.replace('Ort: hof', 'Ort: fehlt')],
        ['an activity without a rule', HORSES.replace('pferdezucht', 'imkerei')],
        ['an unknown use', ORCHARD.replace('nutzung: obst', 'nutzung: weinberg')],
        ['an unknown source', ORCHARD.replace('Quelle: test', 'Quelle: fehlt')],
        ['a finding without a mention', ORCHARD.replace(MENTION, '')],
    ])('rejects %s', (_, finding) => {
        write('befunde/kaputt.md', finding);
        expect(loadDataset(root).errors).toHaveLength(1);
    });

    it('rejects a rule without reasons', () => {
        write('regeln/pferdezucht.md', RULE.replace('Eine Annahme.', ''));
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

    it('accepts neighbours, hints and an exclusion that fits', () => {
        expect(contradictions([wood, { ...orchard, east: 100 }])).toEqual([]);
        expect(contradictions([wood, { ...orchard, level: 'erschlossen' }])).toEqual([]);
        expect(contradictions([orchard, { ...wood, excluded: true }])).toEqual([]);
    });
});
