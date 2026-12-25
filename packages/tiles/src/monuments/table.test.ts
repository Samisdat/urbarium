import { describe, expect, it } from 'vitest';

import { isListInside, pointOf } from './area.ts';
import { candidatesOf, toCsv, withLandPoints } from './table.ts';

const line = (name: string, latitude: string, longitude: string, built = '') =>
    `{{Denkmalliste1 Tabellenzeile|Bezeichnung=${name}|NS=${latitude}|EW=${longitude}|Bauzeit=${built}|Nummer=1}}`;
const PLACES = [{ id: 'duessel', east: 364_427, north: 5_680_775, seeksChurch: false }];

it('turns degrees into the metres of the map', () => {
    expect(pointOf({ latitude: 51.2613548672632, longitude: 7.05856976414865 })).toEqual({
        east: 364_543,
        north: 5_680_680,
    });
});

describe('isListInside', () => {
    it('goes by the coordinates if there are any, and by the town if not', () => {
        const inside = { east: 364_000, north: 5_680_000 };
        const outside = { east: 300_000, north: 5_680_000 };
        expect(isListInside('Liste der Baudenkmäler in Bilk', [inside, inside, outside])).toBe(true);
        expect(isListInside('Liste der Baudenkmäler in Essen', [outside])).toBe(false);
        expect(isListInside('Liste der Bodendenkmäler in Wetter (Ruhr)', [])).toBe(true);
        expect(isListInside('Liste der Baudenkmäler in Bergisch Gladbach', [])).toBe(true);
        expect(isListInside('Liste der Baudenkmäler in Haaren', [])).toBe(false);
    });
});

describe('candidates', () => {
    const found = candidatesOf(
        'Liste der Bodendenkmäler in Wülfrath',
        line('Furt', '51.2613548672632', '7.05856976414865') +
            line('Motte Aachen', '50.77', '6.08') +
            line('Motte Schlickum', '', '') +
            line('Wohnhaus', '', '', '1900')
    );

    it('leaves out what lies outside or is too young', () => {
        expect(found.map(({ name }) => name)).toEqual(['Furt', 'Motte Schlickum']);
    });

    it('takes a missing point from the state only if the name is unique', () => {
        const land = { id: 'a', name: 'MOTTE SCHLICKUM', east: 357_000, north: 5_676_000 };
        expect(withLandPoints(found, [land])[1]).toMatchObject({
            point: { east: 357_000, north: 5_676_000 },
            pointFrom: 'Land NRW',
        });
        expect(withLandPoints(found, [land, { ...land, id: 'b' }])[1]?.point).toBeUndefined();
    });

    it('writes a table that says what is already on the map', () => {
        const [head, first, second] = toCsv(found, PLACES).split('\n');
        expect(head).toContain('"Grund";"Name";"Bauzeit"');
        expect(first).toContain('"364543";"5680680";"Wikipedia";"duessel";"150";"nahe an eingetragenem Ort"');
        expect(second).toContain('"Lage fehlt"');
    });

    it('points out a church that a village still looks for', () => {
        const church = candidatesOf('Liste in Wülfrath', line('Pfarrkirche', '51.2613', '7.0586', '12. Jh.'));
        const seeking = PLACES.map(place => ({ ...place, seeksChurch: true }));
        expect(toCsv(church, seeking)).toContain('Kirchenlage des Orts ist offen');
    });

    it('keeps spreadsheets from running a name as a formula', () => {
        const odd = candidatesOf('Liste in Wülfrath', line('=1+1 Motte', '', ''));
        expect(toCsv(odd, PLACES)).toContain(`"'=1+1 Motte"`);
    });
});
