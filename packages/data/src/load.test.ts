import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { chunkId } from './review.ts';

const SOURCE =
    '---\ntitle: Test\nyear: 1893\nlicence: gemeinfrei\nkind: zeitquelle\nlink: https://example.org\ndied: 1900\n---\n';
const METHOD = '---\ntitle: Wald\nsummary: Test\nsources: []\nadrs: []\n---\n\n# Wald\n';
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
    for (const folder of ['methods', 'places', 'sources', 'lines', 'areas', 'farms']) mkdirSync(join(root, folder));
    writeFileSync(join(root, 'methods/wald.md'), METHOD);
    writeFileSync(join(root, 'sources/bork-1998.md'), SOURCE);
});
afterEach(() => rmSync(dirname(root), { recursive: true }));

function load(place = PLACE, source = SOURCE) {
    writeFileSync(join(root, 'places/testhof.md'), place);
    writeFileSync(join(root, 'sources/test.md'), source);
    return loadDataset(root);
}

const LINE = JSON.stringify({
    type: 'Feature',
    properties: { name: 'Testbach', kind: 'bach', ground: 'tal', sources: ['test'], reason: 'Test' },
    geometry: {
        type: 'LineString',
        coordinates: [
            [364000, 5680000],
            [364100, 5680100],
        ],
    },
});

describe('verdicts from solarsteinn', () => {
    const writeLog = (...sections: string[]) => {
        mkdirSync(join(root, '../.solarsteinn'), { recursive: true });
        const lines = sections.map((section, at) => {
            const chunk = chunkId('data/places/testhof.md', section);
            return JSON.stringify({ Verdict: { chunk, verdict: 'hold', actor: { Human: {} }, at, via: 'session' } });
        });
        writeFileSync(join(root, '../.solarsteinn/triage.jsonl'), lines.join('\n'));
    };
    const [, position = '', mention = ''] = PLACE.split(/^(?=## )/m);

    it('counts nothing without a log', () => {
        expect(load().places[0]).toMatchObject({
            existence: { probability: 45 },
            position: { probability: 50 },
            level: 'vermutet',
        });
    });

    it('needs the mention and the position', () => {
        writeLog(mention);
        expect(load().places[0]).toMatchObject({
            existence: { probability: 90 },
            position: { probability: 50 },
            level: 'vermutet',
        });
        writeLog(mention, position);
        expect(load().places[0]).toMatchObject({
            existence: { probability: 90 },
            position: { probability: 100 },
            level: 'belegt',
        });
    });

    it('forgets the verdict when the text changes', () => {
        writeLog(mention, position);
        const { places } = load(PLACE.replace('Der Hof zahlt.', 'Der Hof zahlt nicht.'));
        expect(places[0]).toMatchObject({
            existence: { probability: 45 },
            position: { probability: 100 },
            level: 'vermutet',
        });
    });

    it('reports a broken log', () => {
        writeLog(mention);
        writeFileSync(join(root, '../.solarsteinn/triage.jsonl'), '<<<<<<< HEAD\n');
        expect(load().errors[0]).toContain('Protokoll von solarsteinn');
    });
});

describe('people and lords', () => {
    const withLord = PLACE.replace('- page: 12\n', '- page: 12\n- lord: stift\n- holder: Hermann\n');
    const withPeople = PLACE.replace(
        '  position:',
        '  residents:\n    ground: geschaetzt\n    sources: [test]\n  position:'
    ).replace('## Nennung 1300', '## Einwohner\n\n- households: 3 bis 5\n- reason: Test\n\n## Nennung 1300');
    const writeLord = () => {
        mkdirSync(join(root, 'lords'));
        const lord = '---\nname: Stift\nkind: stift\ndye: lapis\nsign: S\n---\n';
        writeFileSync(join(root, 'lords/stift.md'), lord);
    };

    it('multiplies households with their size', () => {
        const { places, errors } = load(withPeople);
        expect(errors).toEqual([]);
        expect(places[0]?.residents).toMatchObject({ range: [15, 35], statement: { probability: 40 } });
    });

    it('counts people at another place', () => {
        const priest = '## Einwohner\n\n- countedAt: dorf\n- reason: Test\n\n## Nennung 1300';
        const church = PLACE.replace('## Nennung 1300', priest);
        expect(load(church).errors).toHaveLength(1);
        writeFileSync(join(root, 'places/dorf.md'), withPeople);
        const { places, errors } = load(church);
        expect(errors).toEqual([]);
        expect(places.find(({ id }) => id === 'testhof')).toMatchObject({ residents: undefined, residentsAt: 'dorf' });
    });

    it('takes the mention closest to 1300 and ignores later ones', () => {
        writeLord();
        const precision = 'um 1290: { from: 1276, to: 1300, resolution: ort }\n  "1500": { resolution: ort }';
        const early = withLord
            .replace('Nennung 1300', 'Nennung um 1290')
            .replace("'1300': { resolution: anlage }", precision);
        const late = '\n## Nennung 1500\n\n- source: test\n- page: 1\n- holder: Zu spät\n\nText.\n';
        const { places, lords, errors } = load(early + late);
        expect(errors).toEqual([]);
        expect(places[0]?.lord).toMatchObject({ name: 'stift', when: 'um 1290' });
        expect(places[0]?.holder?.name).toBe('Hermann');
        expect(lords['stift']).toMatchObject({ sign: 'S', dye: 'lapis' });
    });

    it('leaves an unknown lord unknown', () => {
        expect(load().places[0]?.lord).toBeUndefined();
    });

    it.each([
        ['a lord without a file', withLord],
        ['a range that runs backwards', withPeople.replace('3 bis 5', '5 bis 3')],
    ])('rejects %s', (_, place) => {
        expect(load(place).errors).toHaveLength(1);
    });
});

describe('lines', () => {
    it('reads a valid line', () => {
        writeFileSync(join(root, 'lines/testbach.geojson'), LINE);
        const { lines, errors } = load();
        expect(errors).toEqual([]);
        expect(lines[0]).toMatchObject({ id: 'testbach', kind: 'bach', level: 'erschlossen' });
    });

    it.each([
        ['an unknown source', LINE.replace('"test"', '"fehlt"')],
        ['swapped coordinates', LINE.replace('[364000,5680000]', '[5680000,364000]')],
        ['a river without a width in metres', LINE.replace('"kind"', '"width":0,"kind"')],
        ['broken JSON', LINE.slice(1)],
    ])('rejects %s', (_, line) => {
        writeFileSync(join(root, 'lines/testbach.geojson'), line);
        expect(load().errors.length).toBeGreaterThan(0);
    });
});

it('reads farmsteads', () => {
    const farms = {
        type: 'Feature',
        properties: { name: 'Höfe', level: 'vermutet', sources: ['test'], reason: 'Test' },
        geometry: { type: 'MultiPoint', coordinates: [[364000, 5680000]] },
    };
    writeFileSync(join(root, 'farms/test.geojson'), JSON.stringify(farms));
    expect(load()).toMatchObject({ errors: [], farms: [[364000, 5680000]] });
});

describe('areas', () => {
    const area = (source: string) =>
        JSON.stringify({
            type: 'Feature',
            properties: { name: 'Testwald', kind: 'wald', level: 'vermutet', sources: [source], reason: 'Test' },
            geometry: {
                type: 'MultiPolygon',
                coordinates: [
                    [
                        [
                            [364000, 5680000],
                            [364100, 5680100],
                            [364000, 5680100],
                            [364000, 5680000],
                        ],
                    ],
                ],
            },
        });

    it('reads the outer rings', () => {
        writeFileSync(join(root, 'areas/testwald.geojson'), area('test'));
        const { areas, errors } = load();
        expect(errors).toEqual([]);
        expect(areas[0]?.rings[0]).toHaveLength(4);
    });

    it('rejects an unknown source', () => {
        writeFileSync(join(root, 'areas/testwald.geojson'), area('fehlt'));
        expect(load().errors).toHaveLength(1);
    });
});

describe('loadDataset', () => {
    it('reads a valid place', () => {
        const { places, errors } = load();
        expect(errors).toEqual([]);
        expect(places).toHaveLength(1);
        expect(places[0]).toMatchObject({
            id: 'testhof',
            east: 364429,
            position: { probability: 50 },
            existence: { probability: 45 },
            level: 'vermutet',
        });
    });

    it.each([
        ['a forbidden licence', PLACE, SOURCE.replace('gemeinfrei', 'CC-BY-SA-4.0')],
        ['dl-de/by-2-0 without a credit', PLACE, SOURCE.replace('gemeinfrei', 'dl-de/by-2-0')],
        ['a public domain claim without a year of death', PLACE, SOURCE.replace('died: 1900\n', '')],
        ['a public domain claim that is too early', PLACE, SOURCE.replace('1900', '1990')],
        ['a position outside the square', PLACE.replace('364429', '334999'), SOURCE],
        ['an unknown source', PLACE.replace('source: test', 'source: fehlt'), SOURCE],
        ['a misspelled field', PLACE.replace('- page:', '- pagen:'), SOURCE],
        ['a repeated field', PLACE.replace('- page: 12', '- page: 12\n- page: 13'), SOURCE],
        ['a mention without a statement', PLACE.replace('Der Hof zahlt.', ''), SOURCE],
        ['a place without a position', PLACE.replace('## Lage', '## Ort'), SOURCE],
        ['a place without a mention', PLACE.slice(0, PLACE.indexOf('## Nennung')), SOURCE],
        ['a position without a source', PLACE.replace('[test]', '[]'), SOURCE],
        ['a position with an unknown source', PLACE.replace('[test]', '[fehlt]'), SOURCE],
        ['a ground that contradicts the level', PLACE.replace('ground: bau', 'ground: karte'), SOURCE],
        [
            'a hint that is no mention',
            PLACE.replace('  position:', "  existence:\n    indirect: ['1299']\n  position:"),
            SOURCE,
        ],
        [
            'people without a ground',
            PLACE.replace('## Nennung', '## Einwohner\n\n- households: 1\n\n## Nennung'),
            SOURCE,
        ],
        ['an unknown section', `${PLACE}\n## Notiz\n\nText\n`, SOURCE],
    ])('rejects %s', (_, place, source) => {
        expect(load(place, source).errors.length).toBeGreaterThan(0);
    });
});
