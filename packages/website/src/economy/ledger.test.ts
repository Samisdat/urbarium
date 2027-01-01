import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, it } from 'vitest';

import { labourOf } from '../scene/labour.ts';
import { coverOf, freeDays, HARVESTS, restOf, sumOf } from './book.ts';
import { ledgerOf } from './ledger.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const records = loadDataset(DATA);
const open = (id: string) => {
    const scene = loadScene(DATA, id);
    return {
        scene,
        ledger: ledgerOf(
            scene,
            records,
            records.villages.find(village => village.id === id)
        ),
    };
};

describe.each(settlementIds(DATA))('the ledger of %s', id => {
    const { scene, ledger } = open(id);

    it('leaves as much grain as the check of the step', () => {
        for (const { id: harvest, grains } of HARVESTS) {
            const { houses, wages, cottages } = labourOf(scene, records.deliveries, records.crafts, grains);
            for (const book of ledger.books) {
                const left = houses.find(house => house.id === book.id)?.left ?? NaN;
                const paid = wages.find(wage => wage.id === book.id)?.tonnes ?? 0;
                const got = (cottages.find(cottage => cottage.id === book.id)?.here ?? 0) * 0.005;
                expect(restOf(book.grain[harvest]), `${book.id} ${harvest}`).toBeCloseTo(left - paid + got, 2);
            }
        }
    });

    it('gives each till what comes in over its border, and nothing twice', () => {
        for (const till of ['dorf', 'hof', 'ritter'] as const) {
            const books = ledger.books.filter(book => book.till === till);
            const flow = (side: 'from' | 'to') =>
                sumOf(
                    ledger.streams
                        .filter(stream => stream[side] === till && stream.good === 'korn')
                        .map(({ what, amount }) => ({ name: what, amount: amount.mittel }))
                );
            const own = sumOf(
                books.flatMap(({ grain: { mittel } }) => [
                    ...mittel.in.filter(({ kind }) => kind === 'ernte'),
                    ...mittel.out
                        .filter(({ kind }) => ['saat', 'essen', 'pferde', 'schwund'].includes(kind))
                        .map(entry => ({ ...entry, amount: -entry.amount })),
                ])
            );
            const rest = books.reduce((sum, { grain }) => sum + restOf(grain.mittel), 0);
            expect(own + flow('to') - flow('from'), till).toBeCloseTo(rest, 2);
        }
    });

    it('leaves nobody with less than nine tenths of his need in a middling year', () => {
        for (const book of ledger.books) {
            const { need, have, wage } = coverOf(book, 'mittel');
            expect((have + wage) / need, book.id).toBeGreaterThan(0.9);
        }
        expect(ledger.open.mittel).toBe(0);
    });

    it('ends every stream at somebody who is shown', () => {
        const nodes = new Set(ledger.nodes.map(node => node.id));
        expect(ledger.streams.filter(({ from, to }) => !nodes.has(from) || !nodes.has(to))).toEqual([]);
        expect(ledger.nodes.filter(({ name }) => name === '')).toEqual([]);
    });
});

describe('ledgerOf', () => {
    it('keeps village, manor and knights apart', () => {
        const { ledger } = open('duessel');
        const inTill = (till: string) => ledger.books.filter(book => book.till === till).map(({ id }) => id);
        expect(inTill('hof')).toEqual(['hof-zu-duessel']);
        expect(inTill('ritter')).toEqual(['haus-duessel']);
        expect(inTill('dorf')).toHaveLength(9);
    });

    it('brings grain from the fief to the knights and rent from the manor to the chapter', () => {
        const { streams } = open('duessel').ledger;
        expect(streams).toContainEqual(expect.objectContaining({ from: 'graf', to: 'ritter', good: 'korn' }));
        expect(streams).toContainEqual(
            expect.objectContaining({ from: 'hof', to: 'zehntherr', what: 'Pacht des Hofs zu Düssel' })
        );
    });
});

/** What does not add up yet in a middling year. Update with `pnpm vitest run ledger -u`, and tell Bastian when it grows. */
it('keeps the gaps of every house on record', async () => {
    const record = Object.fromEntries(
        settlementIds(DATA).map(id => [
            id,
            Object.fromEntries(
                open(id).ledger.books.flatMap(book => {
                    const tonnes = Math.round(Math.min(0, restOf(book.grain.mittel)) * -100) / 100;
                    const days = Math.round(Math.max(0, -freeDays(book, 'mittel')));
                    return tonnes + days === 0
                        ? []
                        : [[book.id, { ...(tonnes > 0 && { tonnes }), ...(days > 0 && { days }) }]];
                })
            ),
        ])
    );
    await expect(`${JSON.stringify(record, undefined, 2)}\n`).toMatchFileSnapshot(`${DATA}/estimates/open-grain.json`);
});
