import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { ACTIVITIES, FARMS, FIREWOOD } from '@urbarium/data/economy';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, it } from 'vitest';

import { freeDays, HARVESTS, restOf } from './book.ts';
import { fromOutside, growthOf, movesOf } from './moves.ts';
import { regionOf } from './region.ts';
import { storesOf } from './stores.ts';

import type { Good } from './book.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const records = loadDataset(DATA);
const { places, villages, settlements } = records;
const scenes = settlementIds(DATA).map(id => loadScene(DATA, id));
const { drawn, outlines } = regionOf({ scenes, villages, settlements, places, records });
const books = [...drawn, ...outlines].flatMap(({ ledger }) => ledger.books);
const GOODS: readonly Good[] = ['korn', 'vieh', 'geld', 'arbeit'];

describe('movesOf', () => {
    it('leaves as much as the accounts, for every good and every harvest', () => {
        for (const book of books) {
            for (const { id: harvest } of HARVESTS) {
                const moves = movesOf(book, harvest);
                const left = {
                    korn: restOf(book.grain[harvest]),
                    vieh: restOf(book.herd),
                    geld: restOf(book.money),
                    arbeit: freeDays(book, harvest),
                };
                for (const good of GOODS) {
                    expect(growthOf(book.id, moves, good), `${book.id} ${harvest} ${good}`).toBeCloseTo(left[good], 6);
                }
            }
        }
    });

    it('gives something back for everything that somebody gets in exchange', () => {
        // Knights pay with the silver of their lord, and their horses and arms are no goods of the model yet.
        for (const book of books.filter(({ till }) => till !== 'ritter')) {
            const exchanged = movesOf(book, 'mittel').filter(({ cause }) => cause === 'tausch');
            const [got, given] = [
                exchanged.filter(({ to }) => to === book.id),
                exchanged.filter(({ from }) => from === book.id),
            ];
            expect(got.length > 0, `${book.id} bekommt etwas`).toBe(given.length > 0);
        }
    });

    it('wants to know why something comes or goes', () => {
        const [book] = books;
        if (book === undefined) throw new Error('no house');
        const nameless = { ...book, money: { in: [{ name: 'Fund', amount: 1 }], out: [] } };
        expect(() => movesOf(nameless, 'mittel')).toThrow('„Fund“ sagt nicht');
    });
});

/** What the villages cannot give each other. Update with `pnpm vitest run moves -u`, and tell Bastian when it grows. */
it('keeps on record what comes from outside and what goes there', async () => {
    const round = (good: Good, value: number) => Number(value.toFixed(good === 'korn' ? 1 : 0)) + 0;
    const record = Object.fromEntries(
        GOODS.map(good => [
            good,
            Object.fromEntries(Object.entries(fromOutside(books, good)).map(([id, value]) => [id, round(good, value)])),
        ])
    );
    await expect(`${JSON.stringify(record, undefined, 2)}\n`).toMatchFileSnapshot(`${DATA}/estimates/outside.json`);
});

/** How much of everything that takes days a house has: hectares, tonnes and kilograms. */
function sizeOf(house: keyof typeof FIREWOOD): Record<string, number> {
    const same = books.find(book => book.house === house);
    const stores = same === undefined ? [] : storesOf(same);
    const of = (wanted: string) => stores.find(({ id }) => id === wanted);
    return {
        'Hektar Acker': FARMS[house === 'pfarrhof' || house === 'rittersitz' ? 'bauer' : house].hectares,
        'Hektar Wiese': of('heu')?.hectares ?? 0,
        'Tonne Holz': FIREWOOD[house],
        'Kilogramm Flachs': of('flachs')?.used ?? 0,
    };
}
/** Days that may differ, because amounts are rounded and a farm that ploughs alone keeps one horse more. */
const LEEWAY: Record<string, number> = { 'Hektar Acker': 1.5, 'Hektar Wiese': 5 };

it('gives farms the days that their fields, animals, hearths and people take', () => {
    for (const { house, work } of records.means) {
        const size: Record<string, number> = {
            ...sizeOf(house),
            ...(house === 'bauer' && { 'Haushalt mit sechs Menschen': 1 }),
        };
        for (const { activity, name, amount } of work.days.flatMap(({ parts = [] }) => parts)) {
            const entry = ACTIVITIES[activity];
            if (!('days' in entry)) throw new Error(`${name}: ohne Tage`);
            const { per, amount: rate } = entry.days;
            const count = size[per];
            // Larger and poorer households do not follow the rate of six people.
            if (count === undefined) continue;
            expect(Math.abs(amount - rate * count), `${house} ${name}`).toBeLessThanOrEqual(LEEWAY[per] ?? 1);
        }
    }
});
