import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadHouseholds, loadParts, loadSettlement, settlementIds } from './load.ts';

const DATA = resolve(import.meta.dirname, '../../../data');
const villages = settlementIds(DATA);

describe('all villages together', () => {
    it('give every household and everybody in it a name of their own, because links use only that', () => {
        const houses = villages.flatMap(id => loadHouseholds(DATA, id));
        const ids = houses.flatMap(({ id, residents }) => [id, ...residents.map(person => person.id)]);
        expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    });

    it.each(villages)('name only farms that %s has', id => {
        const { homes, manor } = loadSettlement(DATA, id);
        const parts = new Set(loadParts(DATA, id).map(part => part.id));
        const named = [...homes.map(home => home.id), ...(manor === undefined ? [] : [manor.id])];
        expect(named.filter(home => !parts.has(home))).toEqual([]);
    });
});
