import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { readPeriod } from './period.ts';

/** A copy of the real data with a made up second map. */
let root = '';
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const change = (file: string, from: string, to: string) => {
    expect(read(file)).toContain(from);
    writeFileSync(join(root, file), read(file).replace(from, to));
};

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'urbarium-'));
    cpSync(new URL('../../../daten', import.meta.url), root, { recursive: true });
    writeFileSync(
        join(root, 'zeitschnitte/1840.md'),
        read('zeitschnitte/1300.md')
            .replace('jahr: 1300', 'jahr: 1840')
            .replace('[1250, 1350]', '[1800, 1860]')
            .replace('spaet_nach: 1500', 'spaet_nach: 1900')
    );
});
afterEach(() => rmSync(root, { recursive: true }));

const HAMLET = 'orte/hahnenfurth.md';
const kindIn = (year: number) => loadDataset(root, year).places.find(({ id }) => id === 'hahnenfurth')?.kind;
const since = (year: string) => `zeit:\n      ab: ${year}\n      begruendung: Test`;

describe('periods (ADR 0023)', () => {
    it('show nothing in another time that was only written down for 1300', () => {
        const { places, lines, corrections, errors } = loadDataset(root, 1840);
        expect({ places, lines, corrections, errors }).toEqual({ places: [], lines: [], corrections: [], errors: [] });
    });

    it('read the same mention differently', () => {
        change(HAMLET, 'art: weiler', `art:\n  - wert: weiler\n    ${since('um 1200')}`);
        change(HAMLET, '    grund: karte', `    ${since('1200')}\n    grund: karte`);
        const [then, later] = [1300, 1840].map(year =>
            loadDataset(root, year).places.find(({ id }) => id === 'hahnenfurth')
        );
        expect(then?.existence).toMatchObject({ whenChecked: 25, reason: 'Erst nach 1500 genannt.' });
        expect(later?.existence).toMatchObject({ whenChecked: 90, reason: 'In der Zeit von 1800 bis 1860 genannt.' });
    });

    it('know places that change and places that end', () => {
        change(HAMLET, '    grund: karte', `    ${since('1200')}\n    grund: karte`);
        const kinds = (end: string) =>
            `art:\n  - wert: hof\n    zeit: { bis: 1400, begruendung: Test }\n  - wert: weiler\n    zeit: { ab: 1400, ${end}begruendung: Test }`;
        change(HAMLET, 'art: weiler', kinds(''));
        expect([kindIn(1300), kindIn(1840)]).toEqual(['hof', 'weiler']);
        change(HAMLET, kinds(''), kinds('bis: 1840, '));
        expect([kindIn(1300), kindIn(1840)]).toEqual(['hof', undefined]);
    });

    it.each([
        [
            'times that overlap',
            '[{ wert: hof, zeit: { ab: 1200, begruendung: T } }, { wert: burg, zeit: { ab: 1300, begruendung: T } }]',
        ],
        ['a time without a reason', '[{ wert: hof, zeit: { ab: 1200 } }]'],
        ['a time without a year', '[{ wert: hof, zeit: { begruendung: T } }]'],
        ['an end before the start', '[{ wert: hof, zeit: { ab: 1400, bis: 1300, begruendung: T } }]'],
    ])('reject %s', (_, kinds) => {
        change(HAMLET, 'art: weiler', `art: ${kinds}`);
        expect(loadDataset(root).errors[0]).toContain(HAMLET);
    });

    it('need a file with reasons', () => {
        expect(() => readPeriod(root, 1600)).toThrow('zeitschnitte/1600.md fehlt');
        change('zeitschnitte/1840.md', '## Begründung', '## Notiz');
        expect(() => readPeriod(root, 1840)).toThrow('Begründung');
    });
});
