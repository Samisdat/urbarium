import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { readCrafts } from './craft.ts';
import { loadDataset } from './load.ts';

const LINK = '{ reason: Darum., sources: [karte] }';
const write = (pay: string) =>
    `---\nname: Lohn\ntrade: schmied\npay: ${pay}\ndays: 100\noccurrence: ${LINK}\namount: ${LINK}\n---\n`;

describe('readCrafts', () => {
    it('knows several ways to pay and collects the sources', () => {
        const { crafts, errors, references } = readCrafts((_, __, parse) => [parse('lohn', write('{ perHorse: 30 }'))]);
        expect(crafts).toMatchObject([{ pay: { perHorse: 30 }, rent: 0 }]);
        expect(errors).toEqual([]);
        expect(references).toHaveLength(2);
    });

    it('refuses a second pay for the same trade', () => {
        const both = readCrafts((_, __, parse) => ['a', 'b'].map(id => parse(id, write('{ perHorse: 30 }'))));
        expect(both.errors).toEqual(['crafts/b: „schmied“ hat schon einen Lohn']);
    });

    it('is part of the data', () => {
        const { crafts, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(crafts.map(({ trade }) => trade).toSorted()).toEqual(['hirte', 'kalkbrenner', 'mueller', 'schmied']);
    });
});
