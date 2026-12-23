import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { chunkId } from './review.ts';

const SOURCE = '---\ntitel: Test\njahr: 1893\nlizenz: gemeinfrei\ngestorben: 1900\n---\n';
const PLACE = `---
name: Testhof
art: hof
---

## Lage

- Ost: 364429
- Nord: 5680777
- Stufe: belegt
- Begründung: Test

## Nennung 1300

- Quelle: test
- Seite: 12

Der Hof zahlt.
`;

let root = '';
beforeEach(() => {
    root = join(mkdtempSync(join(tmpdir(), 'urbarium-')), 'daten');
    mkdirSync(root);
    mkdirSync(join(root, 'orte'));
    mkdirSync(join(root, 'quellen'));
    mkdirSync(join(root, 'linien'));
    mkdirSync(join(root, 'flaechen'));
    mkdirSync(join(root, 'hoefe'));
});
afterEach(() => rmSync(dirname(root), { recursive: true }));

function load(place = PLACE, source = SOURCE) {
    writeFileSync(join(root, 'orte/testhof.md'), place);
    writeFileSync(join(root, 'quellen/test.md'), source);
    return loadDataset(root);
}

const LINE = JSON.stringify({
    type: 'Feature',
    properties: { name: 'Testbach', art: 'bach', stufe: 'erschlossen', quellen: ['test'], begruendung: 'Test' },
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
            const chunk = chunkId('daten/orte/testhof.md', section);
            return JSON.stringify({ Verdict: { chunk, verdict: 'hold', actor: { Human: {} }, at, via: 'session' } });
        });
        writeFileSync(join(root, '../.solarsteinn/triage.jsonl'), lines.join('\n'));
    };
    const [, position = '', mention = ''] = PLACE.split(/^(?=## )/m);

    it('counts nothing without a log', () => {
        expect(load().places[0]).toMatchObject({ existence: 'vermutet', position: 'vermutet', level: 'vermutet' });
    });

    it('needs the mention and the position', () => {
        writeLog(mention);
        expect(load().places[0]).toMatchObject({ existence: 'belegt', position: 'vermutet', level: 'vermutet' });
        writeLog(mention, position);
        expect(load().places[0]).toMatchObject({ existence: 'belegt', position: 'belegt', level: 'belegt' });
    });

    it('forgets the verdict when the text changes', () => {
        writeLog(mention, position);
        const { places } = load(PLACE.replace('Der Hof zahlt.', 'Der Hof zahlt nicht.'));
        expect(places[0]).toMatchObject({ existence: 'vermutet', position: 'belegt', level: 'vermutet' });
    });

    it('reports a broken log', () => {
        writeLog(mention);
        writeFileSync(join(root, '../.solarsteinn/triage.jsonl'), '<<<<<<< HEAD\n');
        expect(load().errors[0]).toContain('Protokoll von solarsteinn');
    });
});

describe('rights (ADR 0018)', () => {
    const withRight = (year: string) =>
        PLACE.replace('art: hof\n', `art: hof\nrecht:\n  - art: oberhof\n    nennung: '${year}'\n`);

    it('takes the year from the mention', () => {
        const { places, errors } = load(withRight('1300'));
        expect(errors).toEqual([]);
        expect(places[0]?.rights).toEqual([{ kind: 'oberhof', year: 1300, approximate: false, verified: false }]);
    });

    it('needs that mention', () => {
        expect(load(withRight('1299')).errors[0]).toContain('die Nennung 1299 gibt es nicht');
    });

    it('needs exactly one', () => {
        const twice = `${withRight('1300')}\n## Nennung 1300\n\n- Quelle: test\n- Seite: 13\n\nNoch einmal.\n`;
        expect(load(twice).errors[0]).toContain('nicht eindeutig');
    });

    it('leaves out a right that came later', () => {
        const { places } = load(withRight('1400').replace('## Nennung 1300', '## Nennung 1400'));
        expect(places[0]?.rights).toEqual([]);
    });
});

describe('people and lords', () => {
    const withLord = PLACE.replace('- Seite: 12\n', '- Seite: 12\n- Grundherr: stift\n- Inhaber: Hermann\n');
    const residents = '## Einwohner\n\n- Haushalte: 3 bis 5\n- Begründung: Test\n\n## Nennung 1300';
    const writeLord = () => {
        mkdirSync(join(root, 'herren'));
        const lord = '---\nname: Stift\nart: stift\nfarbe: lapis\nzeichen: S\n---\n';
        writeFileSync(join(root, 'herren/stift.md'), lord);
    };

    it('multiplies households with their size', () => {
        const { places, errors } = load(PLACE.replace('## Nennung 1300', residents));
        expect(errors).toEqual([]);
        expect(places[0]?.residents).toEqual([15, 35]);
    });

    it('counts people at another place', () => {
        const priest = '## Einwohner\n\n- Zählt zu: dorf\n- Begründung: Test\n\n## Nennung 1300';
        const church = PLACE.replace('## Nennung 1300', priest);
        expect(load(church).errors).toHaveLength(1);
        writeFileSync(join(root, 'orte/dorf.md'), PLACE.replace('## Nennung 1300', residents));
        const { places, errors } = load(church);
        expect(errors).toEqual([]);
        expect(places.find(({ id }) => id === 'testhof')).toMatchObject({ residents: undefined, residentsAt: 'dorf' });
    });

    it('takes the mention closest to 1300 and ignores later ones', () => {
        writeLord();
        const early = withLord.replace('Nennung 1300', 'Nennung um 1290');
        const late = '\n## Nennung 1500\n\n- Quelle: test\n- Seite: 1\n- Inhaber: Zu spät\n\nText.\n';
        const { places, lords, errors } = load(early + late);
        expect(errors).toEqual([]);
        expect(places[0]?.lord).toEqual({ name: 'stift', year: 1290, approximate: true });
        expect(places[0]?.holder?.name).toBe('Hermann');
        expect(lords['stift']).toMatchObject({ sign: 'S', dye: 'lapis' });
    });

    it('leaves an unknown lord unknown', () => {
        expect(load().places[0]?.lord).toBeUndefined();
    });

    it.each([
        ['a lord without a file', withLord],
        ['a range that runs backwards', PLACE.replace('## Nennung 1300', residents.replace('3 bis 5', '5 bis 3'))],
    ])('rejects %s', (_, place) => {
        expect(load(place).errors).toHaveLength(1);
    });
});

describe('lines', () => {
    it('reads a valid line', () => {
        writeFileSync(join(root, 'linien/testbach.geojson'), LINE);
        const { lines, errors } = load();
        expect(errors).toEqual([]);
        expect(lines[0]).toMatchObject({ id: 'testbach', kind: 'bach', level: 'erschlossen' });
    });

    it.each([
        ['an unknown source', LINE.replace('"test"', '"fehlt"')],
        ['swapped coordinates', LINE.replace('[364000,5680000]', '[5680000,364000]')],
        ['broken JSON', LINE.slice(1)],
    ])('rejects %s', (_, line) => {
        writeFileSync(join(root, 'linien/testbach.geojson'), line);
        expect(load().errors.length).toBeGreaterThan(0);
    });
});

it('reads farmsteads', () => {
    const farms = {
        type: 'Feature',
        properties: { name: 'Höfe', stufe: 'vermutet', quellen: ['test'], begruendung: 'Test' },
        geometry: { type: 'MultiPoint', coordinates: [[364000, 5680000]] },
    };
    writeFileSync(join(root, 'hoefe/test.geojson'), JSON.stringify(farms));
    expect(load()).toMatchObject({ errors: [], farms: [[364000, 5680000]] });
});

describe('areas', () => {
    const area = (source: string) =>
        JSON.stringify({
            type: 'Feature',
            properties: { name: 'Testwald', art: 'wald', stufe: 'vermutet', quellen: [source], begruendung: 'Test' },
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
        writeFileSync(join(root, 'flaechen/testwald.geojson'), area('test'));
        const { areas, errors } = load();
        expect(errors).toEqual([]);
        expect(areas[0]?.rings[0]).toHaveLength(4);
    });

    it('rejects an unknown source', () => {
        writeFileSync(join(root, 'flaechen/testwald.geojson'), area('fehlt'));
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
            position: 'vermutet',
            existence: 'vermutet',
            level: 'vermutet',
        });
    });

    it.each([
        ['a forbidden licence', PLACE, SOURCE.replace('gemeinfrei', 'CC-BY-SA-4.0')],
        ['a public domain claim without a year of death', PLACE, SOURCE.replace('gestorben: 1900\n', '')],
        ['a public domain claim that is too early', PLACE, SOURCE.replace('1900', '1990')],
        ['a position outside the square', PLACE.replace('364429', '334999'), SOURCE],
        ['an unknown source', PLACE.replace('Quelle: test', 'Quelle: fehlt'), SOURCE],
        ['a misspelled field', PLACE.replace('- Seite:', '- Seiten:'), SOURCE],
        ['a repeated field', PLACE.replace('- Seite: 12', '- Seite: 12\n- Seite: 13'), SOURCE],
        ['a mention without a statement', PLACE.replace('Der Hof zahlt.', ''), SOURCE],
        ['a place without a position', PLACE.replace('## Lage', '## Ort'), SOURCE],
        ['a place without a mention', PLACE.slice(0, PLACE.indexOf('## Nennung')), SOURCE],
        ['an unknown section', `${PLACE}\n## Notiz\n\nText\n`, SOURCE],
    ])('rejects %s', (_, place, source) => {
        expect(load(place, source).errors.length).toBeGreaterThan(0);
    });
});
