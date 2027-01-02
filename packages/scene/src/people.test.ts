import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { drawHousehold, houseRankOf, PEOPLE } from './household.ts';
import { loadCharacters, loadHouseholds, loadScene, settlementIds } from './load.ts';
import { householdSchema, namesFor, namesSchema } from './people.ts';
import { rollCharacters } from './roll.ts';
import { tie } from './ties.ts';

const DATA = resolve(import.meta.dirname, '../../../data');
const characters = loadCharacters(DATA);
const known = namesSchema.parse(JSON.parse(readFileSync(`${DATA}/names.json`, 'utf8')));
describe.each(settlementIds(DATA))('people of %s (ADR 0039)', village => {
    const { year, parts } = loadScene(DATA, village);
    const houses = loadHouseholds(DATA, village);
    const names = namesFor(known, village);
    const all = houses.flatMap(({ residents }) => residents);
    const person = (id: string | undefined) => all.find(other => other.id === id);

    it('live in every farm, as many as it feeds', () => {
        const homes = parts.flatMap(part => ({ id: part.id, rank: houseRankOf(part) })).filter(({ rank }) => rank);
        expect(houses.map(({ id }) => id).toSorted()).toEqual(homes.map(({ id }) => id).toSorted());
        for (const { id, rank } of homes) {
            const house = houses.find(other => other.id === id);
            expect(house?.residents.length, id).toBe(rank && PEOPLE[rank]);
        }
        expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
        // The card of the village says the same number.
        const card = readFileSync(`${DATA}/villages/${village}.md`, 'utf8');
        expect(card).toContain(`\npeople: ${all.length}\n`);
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

    it('have traits and tales that suit them, and no sentence is told by many', () => {
        const { topics, traits } = characters;
        const counts = new Map<string, number>();
        for (const { id, born, sex, role, ...rolled } of all) {
            const age = year - born;
            expect(rolled.traits.length, id).toBeGreaterThan(0);
            expect(rolled.tales.length, id).toBeGreaterThan(0);
            const own = rolled.traits.map(key => traits.find(trait => trait.id === key));
            expect(own.flatMap(trait => trait?.against ?? []).filter(key => rolled.traits.includes(key))).toEqual([]);
            const told = rolled.tales.map(tale =>
                topics.find(topic => topic.id === tale.topic)?.texts.find(text => text.id === tale.text)
            );
            for (const suited of [...own, ...told]) {
                expect(suited && age >= suited.ages[0] && age <= suited.ages[1], id).toBe(true);
                expect(suited?.sex ?? sex, id).toBe(sex);
                expect(suited?.roles ?? [role], id).toContain(role);
                expect(suited?.village ?? village, id).toBe(village);
            }
            for (const { topic, text } of rolled.tales)
                counts.set(`${topic} ${text}`, (counts.get(`${topic} ${text}`) ?? 0) + 1);
        }
        expect(Math.max(...counts.values())).toBe(1);
    });

    it('tell of others who are old enough for the story', () => {
        for (const { id, tales } of all) {
            for (const { topic, text, other } of tales) {
                const whom = characters.topics
                    .find(candidate => candidate.id === topic)
                    ?.texts.find(candidate => candidate.id === text)?.other;
                if (other === undefined || whom === undefined) continue;
                const age = year - (person(other)?.born ?? Number.NaN);
                expect(age >= whom.ages[0] && age <= whom.ages[1], `${id}: ${topic}`).toBe(true);
            }
        }
    });

    it('serve while they are young, most of them', () => {
        const ages = all.filter(({ role }) => role === 'knecht' || role === 'magd').map(({ born }) => year - born);
        expect(ages.filter(age => age <= 26).length / ages.length).toBeGreaterThan(0.6);
    });

    it('met history only if they were old enough, or know it from others', () => {
        const { events } = characters;
        const met = all.flatMap(({ event }) => event ?? []);
        expect(all.filter(({ event }) => event === undefined)).toEqual([]);
        // Some, not everybody.
        expect(met.length).toBeGreaterThan(all.length / 5);
        expect(met.length).toBeLessThan(all.length / 2);
        for (const { texts, year: then } of events) {
            expect(then).toBeLessThanOrEqual(year);
            for (const { text, ages, told, sources } of texts) {
                if (told === undefined) expect(ages[0] - (year - then), text).toBeGreaterThanOrEqual(4);
                for (const source of sources) readFileSync(`${DATA}/sources/${source}.md`);
            }
        }
        const keys = met.map(({ id, text }) => `${id} ${text}`);
        expect(new Set(keys).size).toBe(keys.length);
    });

    it('stay as they are when a farm is added, only the newcomers look for ties', () => {
        const before = JSON.stringify(houses);
        const fresh = drawHousehold({ id: 'hof-neu', rank: 'bauer', trade: undefined, byname: undefined }, names, year);
        tie([fresh], houses, { names, year, neighbours: ['Gruiten'] });
        expect(JSON.stringify(houses)).toBe(before);
        const { rank: _, open: _o, ...drawn } = fresh;
        const newcomer = householdSchema.parse(drawn);
        const more = { id: village, households: [...houses, newcomer], parts, year, elsewhere: new Set<string>() };
        const rolled = rollCharacters(more, characters);
        expect(rolled.slice(0, -1)).toEqual(houses);
        expect(rolled).toEqual(rollCharacters(more, characters));
        const house = rolled.at(-1) ?? newcomer;
        expect(house.residents).toHaveLength(PEOPLE.bauer);
        expect(house.residents.every(({ traits }) => traits.length > 0)).toBe(true);
        const ties = house.residents.flatMap(({ sibling, godparent }) => [sibling ?? [], godparent ?? []].flat());
        expect(ties.every(id => person(id) !== undefined)).toBe(true);
    });

    it('come out the same every time they are drawn', () => {
        const home = { id: 'hof-neu', rank: 'koetter', trade: undefined, byname: undefined } as const;
        expect(drawHousehold(home, names, year)).toEqual(drawHousehold(home, names, year));
    });
});

describe('the tables of characters (ADR 0048)', () => {
    it('roll on two tables of a hundred, whose links and sources exist', () => {
        const { topics, traits } = characters;
        const topicIds = new Set(topics.map(({ id }) => id));
        const traitIds = new Set(traits.map(({ id }) => id));
        expect([topicIds.size, traitIds.size]).toEqual([100, 100]);
        expect(traits.map(({ roll }) => roll).toSorted((a, b) => a - b)).toEqual(
            Array.from({ length: 100 }, (_, index) => index + 1)
        );
        for (const { more, less, against } of traits) {
            expect([...more, ...less].filter(id => !topicIds.has(id))).toEqual([]);
            expect(against.filter(id => !traitIds.has(id))).toEqual([]);
        }
        expect(topics.flatMap(({ against }) => against).filter(id => !topicIds.has(id))).toEqual([]);
        for (const source of topics.flatMap(({ texts }) => texts.flatMap(({ sources }) => sources)))
            readFileSync(`${DATA}/sources/${source}.md`);
    });
});
