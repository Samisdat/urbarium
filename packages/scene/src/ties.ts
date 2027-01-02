import { drawName } from './household.ts';
import { lotOf } from './lot.ts';

import type { DraftHousehold } from './household.ts';
import type { Household, Life, Names } from './people.ts';

/** Three of four servants are unmarried and young, the others stay in service for life (ADR 0039). Shares and ages are assumed. */
const [YOUNG, GROWN] = [
    { share: 0.75, from: 15, years: 12 },
    { share: 0.25, from: 27, years: 18 },
];
function servantAge(chance: number): number {
    const { from, years, share, rest } =
        chance < YOUNG.share ? { ...YOUNG, rest: chance } : { ...GROWN, rest: chance - YOUNG.share };
    return from + Math.floor((rest / share) * years);
}

/** Share of wives from the village itself. Assumed. */
const FROM_HERE = 0.6;

/** What the households of a village have in common. */
interface Region {
    names: Names;
    year: number;
    /** Parishes around where servants and wives come from. */
    neighbours: readonly string[];
}

type Known = Pick<Household, 'id' | 'residents' | 'away' | 'estate'> | DraftHousehold;

/** Everybody has a number of their own for every choice, and the highest wins. Whoever is new changes nothing else. */
function highest<T extends { id: string }>(chooser: string, candidates: readonly T[]): T | undefined {
    const numbers = candidates.map(candidate => ({ candidate, number: lotOf(`${chooser} ${candidate.id}`)() }));
    return numbers.toSorted((a, b) => b.number - a.number)[0]?.candidate;
}

const oneOf = (places: readonly string[], lot: () => number) => places[Math.floor(lot() * places.length)] ?? '';
const isBetween = (value: number, from: number, to: number) => value >= from && value <= to;

/** Children who left one farm serve on another. For the rest somebody comes from a parish nearby. */
function hire(house: DraftHousehold, others: readonly Known[], { names, year, neighbours }: Region) {
    const taken = new Set(others.flatMap(({ residents }) => residents.map(({ id }) => id)));
    for (const [index, sex] of house.open.entries()) {
        const leaving = others
            .flatMap(({ away, estate }) => (estate === undefined ? away : []))
            .filter(child => child.sex === sex && !child.inTown && !taken.has(child.id) && year - child.born <= 26);
        const role = sex === 'mann' ? 'knecht' : 'magd';
        const found = highest(`${house.id} servant ${index}`, leaving);
        if (found !== undefined) {
            taken.add(found.id);
            house.residents.push({ ...found, role });
            continue;
        }
        const lot = lotOf(`${house.id} stranger ${index}`);
        const born = year - servantAge(lot());
        const used = new Set(house.residents.map(({ name }) => name));
        const name = drawName(lot, names, sex, born, used);
        const origin = oneOf(neighbours, lot);
        house.residents.push({ id: `${house.id}-g${index + 1}`, name, sex, born, parents: [], role, origin });
    }
}

/** A wife is the sister of somebody on another farm, or she comes from a parish nearby. */
function marryIn(house: DraftHousehold, all: readonly Known[], { neighbours }: Region) {
    const wife = house.residents.find(({ role }) => role === 'frau');
    // Knights marry among themselves, so there is nobody for them in the village.
    if (wife === undefined || house.estate !== undefined) return;
    const lot = lotOf(`${house.id} wife`);
    const pairs = all.flatMap(({ id, residents }) =>
        residents.flatMap(({ id: person, sibling }) => (sibling === undefined ? [] : [{ house: id, person, sibling }]))
    );
    const busy = new Set(pairs.flatMap(({ person, sibling }) => [person, sibling]));
    const candidates = all
        .filter(({ id, estate }) => id !== house.id && estate === undefined)
        .flatMap(({ residents }) => residents.map(person => ({ ...person, elders: residents })))
        .filter(({ id, role, born, parents, elders }) => {
            const old = elders.find(elder => elder.id === parents[0]);
            const fits = old === undefined || isBetween(wife.born - old.born, 17, old.sex === 'frau' ? 42 : 55);
            return role === 'mann' && !busy.has(id) && isBetween(Math.abs(wife.born - born), 1, 14) && fits;
        });
    const brother = lot() < FROM_HERE ? highest(wife.id, candidates) : undefined;
    if (brother === undefined) wife.origin = oneOf(neighbours, lot);
    else wife.sibling = brother.id;
}

/** Every child has a godparent from another house. */
function baptise(house: DraftHousehold, all: readonly Known[]) {
    if (house.estate !== undefined) return;
    const adults = all
        .filter(
            ({ id, residents, estate }) =>
                id !== house.id && estate === undefined && !residents.some(({ role }) => role === 'pfarrer')
        )
        .flatMap(({ residents }) => residents)
        .filter(({ role }) => role !== 'kind');
    for (const child of house.residents) {
        if (child.role !== 'kind') continue;
        const fitting = adults.filter(({ sex, born }: Life) => sex === child.sex && child.born - born >= 16);
        const godparent = highest(child.id, fitting);
        if (godparent !== undefined) child.godparent = godparent.id;
    }
}

/** Ties the new households to each other and to the recorded ones, which stay as they are (ADR 0039). */
export function tie(fresh: DraftHousehold[], recorded: readonly Household[], region: Region) {
    for (const house of fresh) {
        hire(house, [...recorded, ...fresh.filter(({ id }) => id !== house.id)], region);
    }
    const all = [...recorded, ...fresh];
    for (const house of fresh) marryIn(house, all, region);
    for (const house of fresh) baptise(house, all);
}
