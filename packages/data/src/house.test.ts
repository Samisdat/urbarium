import { describe, expect, it } from 'vitest';

import { parseQuarter } from './house.ts';

const QUARTER = `---
name: Testviertel
place: koeln
landmarks:
  brunnen: Brunnen
houses:
  hecht: { name: Zum Hecht, kind: wohnhaus }
  ofen: { name: Ofen, kind: backhaus }
---

## Zum Hecht, Nennung 1298

- source: test
- page: 1
- owner: Arnold
- beside: ofen, brunnen

Arnold kauft das Haus.

## Zum Hecht, Nennung 1300

- source: test
- page: 2

Arnold hat es noch.

## Ofen, Nennung um 1300

- source: test
- page: 3

Ein Backhaus.
`;

const parse = (markdown: string) => parseQuarter('test', markdown, () => false);

describe('houses of a quarter', () => {
    it('collects the mentions of each house with owner and neighbours', () => {
        const [hecht, ofen] = parse(QUARTER).houses;
        expect(hecht?.mentions.map(({ year }) => year)).toEqual([1298, 1300]);
        expect(hecht?.mentions[0]).toMatchObject({
            owner: 'Arnold',
            verified: false,
            neighbours: [
                { side: 'beside', id: 'ofen' },
                { side: 'beside', id: 'brunnen' },
            ],
        });
        expect(ofen).toMatchObject({ kind: 'backhaus', mentions: [{ approximate: true }] });
    });

    it('judges the section as it stands in the file', () => {
        const { houses } = parseQuarter('test', QUARTER, section => section.startsWith('## Ofen, Nennung um 1300'));
        expect(houses.map(({ mentions }) => mentions[0]?.verified)).toEqual([false, true]);
    });

    it.each([
        ['an unknown neighbour', 'ofen, brunnen', 'turm', 'Nachbar „turm“ gibt es nicht'],
        ['itself as neighbour', 'ofen, brunnen', 'hecht', 'sein eigener Nachbar'],
        ['a house missing in the head', '## Ofen,', '## Herd,', 'Haus „Herd“ fehlt'],
        [
            'a house without mention',
            '  brunnen: Brunnen\nhouses:',
            '  brunnen: Brunnen\nhouses:\n  leer: { name: Leer, kind: hofstatt }',
            'hat keine Nennung',
        ],
        ['two houses of one name', 'name: Ofen', 'name: Zum Hecht', 'heißen gleich'],
        ['a landmark that is a house', '  brunnen: Brunnen', '  ofen: Ofen', 'steht unter'],
        ['a title without house', '## Ofen, Nennung', '## Nennung', 'muss „Name des Hauses'],
    ])('rejects %s', (_, from, to, message) => {
        expect(() => parse(QUARTER.replace(from, to))).toThrow(message);
    });
});
