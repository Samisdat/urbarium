import { expect, it } from 'vitest';

import { forHarvests } from './book.ts';
import { helpersOf } from './helpers.ts';

import type { Book } from './book.ts';
import type { Position } from '@urbarium/scene';

interface Numbers {
    /** Days that are free, or missing if negative. */
    free: number;
    /** Tonnes that are left. */
    left?: number;
    isCottage?: boolean;
}

const book = (id: string, { free, left = 0, isCottage = true }: Numbers): Book => ({
    ...{ id, name: id, till: 'dorf', house: isCottage ? 'koetter' : 'bauer', rank: '', isCottage, people: 5, rent: 0 },
    animals: { pferd: 0, rind: 0, schwein: 0, schaf: 0 },
    grain: forHarvests(() => ({ in: [{ kind: 'ernte', name: 'Ernte', amount: left }], out: [] })),
    herd: { in: [], out: [] },
    money: { in: [], out: [] },
    work: { all: 100, days: [{ name: 'Acker', amount: 100 - free }], hired: forHarvests(() => 0), service: 0 },
});
const village = (id: string, east: number, books: readonly Book[]) => ({
    id,
    at: [east, 0] as Position,
    ledger: { village: id, books },
});
const farm = (left: number) => book('hof', { free: -40, left, isCottage: false });

it('lets cottagers of the village help before those of the neighbours', () => {
    const [home, near] = helpersOf([
        village('Hier', 0, [farm(1), book('kotten', { free: 30 })]),
        village('Nah', 1000, [book('fremd', { free: 30 })]),
    ]);
    expect(home?.help[4]?.hof?.paid).toEqual({ here: 30 * 0.005, abroad: expect.closeTo(10 * 0.005) });
    expect(near?.help[4]?.fremd?.earned.abroad).toBeCloseTo(10 * 0.005);
    expect(home?.links).toMatchObject([{ village: 'Nah', isOut: false, what: 'Helfer' }]);
    expect(home?.links[0]?.amount.mittel).toBeCloseTo(10);
});

it('pays only with grain that is left', () => {
    const [home] = helpersOf([village('Hier', 0, [farm(0.05), book('kotten', { free: 30 })])]);
    expect(home?.help[4]?.kotten?.earned.here).toBeCloseTo(0.05);
});

it('takes neither farmers as helpers nor anybody from more than an hour away', () => {
    const [home] = helpersOf([
        village('Hier', 0, [farm(1), book('nachbar', { free: 30, isCottage: false })]),
        village('Fern', 4000, [book('fremd', { free: 30 })]),
    ]);
    expect(home?.help[4]?.hof?.paid).toEqual({ here: 0, abroad: 0 });
    expect(home?.links).toEqual([]);
});
