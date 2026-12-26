import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';

const SOURCE =
    '---\ntitle: Test\nyear: 1893\nlicence: gemeinfrei\nkind: zeitquelle\nlink: https://example.org\ndied: 1900\n---\n';
const PLACE = `---
name: Testhof
kind: hof
statements:
  position:
    ground: bau
    sources: [test]
precision:
  '1300': { resolution: anlage }
---

## Lage

- east: 364429
- north: 5680777
- level: belegt
- reason: Test

## Nennung 1300

- source: test
- page: 12

Der Hof zahlt.
`;

let root = '';
beforeEach(() => {
    root = join(mkdtempSync(join(tmpdir(), 'urbarium-')), 'data');
    mkdirSync(root);
    cpSync(new URL('../../../data/periods', import.meta.url), join(root, 'periods'), { recursive: true });
    mkdirSync(join(root, 'methods'));
    writeFileSync(
        join(root, 'methods/wald.md'),
        '---\ntitle: Wald\nsummary: Test\nsources: []\nadrs: []\n---\n\n# Wald\n'
    );
    mkdirSync(join(root, 'places'));
    mkdirSync(join(root, 'sources'));
    writeFileSync(join(root, 'sources/bork-1998.md'), SOURCE);
    mkdirSync(join(root, 'lines'));
    mkdirSync(join(root, 'areas'));
    mkdirSync(join(root, 'farms'));
});
afterEach(() => rmSync(dirname(root), { recursive: true }));

function load(place = PLACE, source = SOURCE) {
    writeFileSync(join(root, 'places/testhof.md'), place);
    writeFileSync(join(root, 'sources/test.md'), source);
    return loadDataset(root);
}

describe('sources (ADR 0031)', () => {
    it.each([
        ['a source without a link', PLACE, SOURCE.replace('link: https://example.org\n', '')],
        ['a source without a kind', PLACE, SOURCE.replace('kind: zeitquelle\n', '')],
        ['a source read in a work that does not exist', PLACE, SOURCE.replace('died:', 'via: fehlt\ndied:')],
        [
            'a quote from protected research',
            PLACE.replace('- page: 12', '- page: 12\n- quote: Wörtlich.'),
            SOURCE.replace('licence: gemeinfrei', 'licence: nur-fakten'),
        ],
    ])('rejects %s', (_, place, source) => {
        expect(load(place, source).errors.length).toBeGreaterThan(0);
    });
});

describe('own assumptions (ADR 0031)', () => {
    const assumed = (method: string) =>
        PLACE.replace(
            '  position:',
            `  residents:\n    ground: angenommen\n    sources: []\n${method}  position:`
        ).replace('## Nennung 1300', '## Einwohner\n\n- households: 1\n- reason: Test\n\n## Nennung 1300');

    it('link to the article that explains them', () => {
        const { places, methods, errors } = load(assumed('    method: wald\n'));
        expect(errors).toEqual([]);
        expect(places[0]?.residents?.statement).toMatchObject({ probability: 20, method: 'wald' });
        expect(methods).toMatchObject([{ id: 'wald', title: 'Wald' }]);
    });

    it('need an article that exists', () => {
        expect(load(assumed('')).errors).toHaveLength(1);
        expect(load(assumed('    method: fehlt\n')).errors).toEqual([
            'places/testhof: Artikel „fehlt“ gibt es nicht in data/methods',
        ]);
    });

    it('allow quotes from openly licensed sources', () => {
        expect(load(PLACE.replace('- page: 12', '- page: 12\n- quote: Wörtlich.')).errors).toEqual([]);
    });
});
