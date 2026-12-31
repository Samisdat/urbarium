import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { drawHousehold, furnish, PEOPLE } from './household.ts';
import { loadEveryday, loadHouseholds, loadScene } from './load.ts';
import { namesSchema } from './people.ts';
import { tie } from './ties.ts';

const DATA = resolve(import.meta.dirname, '../../../data');
const { year, parts } = loadScene(DATA, 'duessel');
const houses = loadHouseholds(DATA, 'duessel');
const everyday = loadEveryday(DATA);
const names = namesSchema.parse(JSON.parse(readFileSync(`${DATA}/names.json`, 'utf8')));
const all = houses.flatMap(({ residents }) => residents);
const person = (id: string | undefined) => all.find(other => other.id === id);

describe('people of Düssel (ADR 0039)', () => {
    it('live in every farm, as many as it feeds', () => {
        const homes = parts.filter(({ kind }) => kind === 'hof' || kind === 'pfarrhof');
        expect(houses.map(({ id }) => id).toSorted()).toEqual(homes.map(({ id }) => id).toSorted());
        for (const { id, rank } of homes) {
            const house = houses.find(other => other.id === id);
            expect(house?.residents.length, id).toBe(PEOPLE[rank ?? 'pfarrhof']);
        }
        expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
    });

    it('never bear a first name that a source ties to the village', () => {
        const taken = new Set(names.taken.map(({ name }) => name));
        const everybody = houses.flatMap(({ residents, away, dead }) => [...residents, ...away, ...dead]);
        expect(everybody.filter(({ name }) => taken.has(name))).toEqual([]);
    });

    it('have parents, brothers and godparents of a possible age', () => {
        for (const { id, born, parents, sibling, godparent, spouse } of all) {
            expect(born, id).toBeLessThanOrEqual(year);
            for (const parent of parents) {
                const age = born - (person(parent)?.born ?? Number.NaN);
                expect(age >= 17 && age <= 60, `${id} and ${parent}`).toBe(true);
            }
            if (sibling !== undefined) expect(Math.abs(born - (person(sibling)?.born ?? 0)), id).toBeLessThan(15);
            if (godparent !== undefined) expect(born - (person(godparent)?.born ?? year), id).toBeGreaterThan(15);
            if (spouse !== undefined) expect(person(spouse)?.spouse, id).toBe(id);
        }
    });

    it('each have something they love, a joy and a sorrow that exist and rest on known sources', () => {
        const known = (list: { id: string }[], id: string) => list.some(custom => custom.id === id);
        for (const { id, treasure, joy, worry } of all) {
            expect(known(everyday.treasures, treasure), id).toBe(true);
            expect(known(everyday.joys, joy), id).toBe(true);
            expect(known(everyday.worries, worry), id).toBe(true);
        }
        for (const { sources } of [...everyday.treasures, ...everyday.joys, ...everyday.worries])
            for (const source of sources) readFileSync(`${DATA}/sources/${source}.md`);
    });

    it('stay as they are when a farm is added, only the newcomers look for ties', () => {
        const before = JSON.stringify(houses);
        const fresh = drawHousehold({ id: 'hof-neu', rank: 'bauer', trade: undefined, byname: undefined }, names, year);
        tie([fresh], houses, names, year);
        expect(JSON.stringify(houses)).toBe(before);
        const house = furnish(fresh, everyday, year, new Map());
        expect(house.residents).toHaveLength(PEOPLE.bauer);
        const ties = house.residents.flatMap(({ sibling, godparent }) => [sibling ?? [], godparent ?? []].flat());
        expect(ties.every(id => person(id) !== undefined)).toBe(true);
    });

    it('come out the same every time they are drawn', () => {
        const home = { id: 'hof-neu', rank: 'koetter', trade: undefined, byname: undefined } as const;
        expect(drawHousehold(home, names, year)).toEqual(drawHousehold(home, names, year));
    });
});
