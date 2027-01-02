import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { parseSettlement } from '@urbarium/data';
import { describe, expect, it } from 'vitest';

import { houseRankOf } from './household.ts';
import { loadHouseholds, loadParts, loadSettlement, settlementIds } from './load.ts';

const DATA = resolve(import.meta.dirname, '../../../data');
const villages = settlementIds(DATA);

describe('all villages together', () => {
    it('give every household and everybody in it a name of their own, because links use only that', () => {
        const houses = villages.flatMap(id => loadHouseholds(DATA, id));
        const ids = houses.flatMap(({ id, residents }) => [id, ...residents.map(person => person.id)]);
        expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    });

    /** The drawing keeps a copy of both, so this notices when only one of them changes. */
    it.each(villages)('draw every house of %s as its settlement describes it', id => {
        const { manor } = loadSettlement(DATA, id);
        const { houses } = parseSettlement(id, readFileSync(resolve(DATA, `settlements/${id}.md`), 'utf8'));
        const drawn = loadParts(DATA, id)
            .filter(part => houseRankOf(part) !== undefined)
            .map(part => [part.id, [part.name, houseRankOf(part), part.reason, part.team]]);
        const described = houses.map(({ id: house, name, rank, team }) => [
            house,
            [name, rank.value, rank.reason, team],
        ]);
        expect(Object.fromEntries(drawn)).toEqual(Object.fromEntries(described));
        if (manor !== undefined) expect(houses.map(house => house.id)).toContain(manor.id);
    });
});
