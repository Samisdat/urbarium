import { describe, expect, it } from 'vitest';

import { plain, readRows } from './wikitext.ts';

const RURAL = `{{Denkmalliste1 Tabellenkopf}}
{{Denkmalliste1 Tabellenzeile
| Bild = Motte.jpg
| Bezeichnung = Ehemalige Burganlage, [[Motte Zoppesmur|Zoppesmur]]
| Ortsteil = Leysiefen
| Adresse = Zoppesmur
| NS = 51.13
| EW = 7.05
| Beschreibung = Scherben aus dem 12. Jh.<ref>{{Literatur|Titel=Burgen}}</ref>
| Bauzeit = 12.&nbsp;Jh. <!-- Quelle? -->
| Nummer = 22
}}
{{Denkmalliste1 Tabellenzeile|Bezeichnung=Furt|NS=|EW=}}
|}`;
const COLOGNE = `{{Denkmalliste Köln Tabellenzeile |Ortsteil= Junkersdorf |Nummer_Denkmalliste= 1268 |Adresse= Am Hof
|Bezeichnung= [[Alte Dorfkirche Köln-Junkersdorf|alte Kirche]] |NS= |EW= ||Commonscat= |Bauzeit=13. Jahrhundert|Eintragung= 1983 }}`;

describe('readRows', () => {
    it('reads names, dates and coordinates without the describing text', () => {
        const [motte, ford] = readRows(RURAL);
        expect(motte).toEqual({
            name: 'Ehemalige Burganlage, Zoppesmur',
            address: 'Zoppesmur, Leysiefen',
            built: '12. Jh.',
            number: '22',
            hint: '12. Jh',
            latitude: 51.13,
            longitude: 7.05,
        });
        expect(ford).toMatchObject({ name: 'Furt', built: '', hint: '', latitude: undefined });
    });

    it.each([
        ['aus dem 17. Jahrhundert', ''],
        ['im 18. Jh. erneuert', ''],
        ['Vorgänger 7. Jh.', '7. Jh'],
    ])('looks for old centuries only: %s', (text, hint) => {
        const [row] = readRows(`{{Denkmalliste1 Tabellenzeile|Bezeichnung=Haus|Beschreibung=${text}}}`);
        expect(row?.hint).toBe(hint);
    });

    it('reads the template of Cologne', () => {
        expect(readRows(COLOGNE)).toMatchObject([
            { name: 'alte Kirche', built: '13. Jahrhundert', number: '1268', address: 'Am Hof, Junkersdorf' },
        ]);
    });

    it('stops at a broken template', () => {
        expect(() => readRows('{{Denkmalliste1 Tabellenzeile | Bezeichnung = Furt')).toThrow('Vorlage ohne Ende');
    });
});

it('plain drops markup', () => {
    expect(plain("''[[Haus Düssel]]''<br />um&nbsp;1200<ref name=\"a\" />")).toBe('Haus Düssel um 1200');
});
