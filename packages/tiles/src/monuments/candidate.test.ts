import { describe, expect, it } from 'vitest';

import { reasonFor, yearsOf } from './candidate.ts';

const row = (name: string, built = '', hint = '') => ({ name, built, hint });

describe('yearsOf', () => {
    it.each([
        ['12. Jh. (Langhaus), 1888/89 (Chor)', [1100, 1888]],
        ['11.–13. Jahrhundert', [1000, 1200]],
        ['11./12. Jh.', [1000, 1100]],
        ['12. J. (Turm), 1844', [1100, 1844]],
        ['Ende 12. Jh', [1100]],
        ['um 1210', [1210]],
        ['13. Juli 1920', [1920]],
        ['', []],
    ])('reads %s', (text, years) => expect(yearsOf(text)).toEqual(years));
});

describe('reasonFor', () => {
    it.each([
        [row('Pfarrkirche', '12. Jh., 1888'), 'Bauzeit'],
        [row('Schloss', 'vor 1265'), 'Bauzeit'],
        [row('Haus', '14. Jh.'), 'Bauzeit'],
        [row('Motte Schlickum'), 'Stichwort'],
        [row('Wasserburgwüstung Haus Bavier'), 'Stichwort'],
        [row('Kirche St. Johannes der Täufer'), 'Stichwort'],
        [row('Furt'), 'Stichwort'],
        [row('Hof Winkelsen', '', 'Mittelalter'), 'Beschreibung'],
        [row('Pfarrkirche', '1886'), undefined],
        [row('Römische Villa', '3. Jh.'), undefined],
        [row('Industriewüstung Friedrichshammer'), undefined],
        [row('Wohnhaus Burgstraße'), undefined],
        [row('Wohnhaus', '16. Jh.'), undefined],
    ])('%o', (input, reason) => expect(reasonFor(input)).toBe(reason));
});
