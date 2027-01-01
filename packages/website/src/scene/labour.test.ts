import { resolve } from 'node:path';

import { loadDataset, WORKDAYS } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, it, test } from 'vitest';

import { craftDaysOf, labourOf, sharesOf, worksOf } from './labour.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const { deliveries, crafts, means } = loadDataset(DATA);
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

describe.each(settlementIds(DATA))('the work of %s (step 20)', village => {
    const scene = loadScene(DATA, village);
    const shares = sharesOf(scene, crafts);

    it('pays no craft more than the houses give', () => {
        for (const { name, pay } of crafts) {
            const of = (pays: { craft: string; tonnes: number }[]) =>
                sum(pays.filter(({ craft }) => craft === name).map(({ tonnes }) => tonnes));
            const earned = sum(shares.map(share => of(share.earned)));
            const paid = 'outside' in pay ? pay.outside : sum(shares.map(share => of(share.paid)));
            if (earned > 0) expect(earned, name).toBeCloseTo(paid);
        }
    });

    /** In a middling year nobody has to starve, however unfair the grain is shared (ADR 0044). */
    it('has enough grain for everybody together, after seed, tithe, dues, rent and what spoils', () => {
        const { houses } = labourOf(scene, deliveries, crafts);
        expect(sum(houses.map(({ left }) => left))).toBeGreaterThan(0);
    });

    it('leaves the cottagers nearly enough days for craft and wages', () => {
        const work = means.find(({ house }) => house === 'koetter')?.work ?? { hands: 0, days: [] };
        const free = work.hands * WORKDAYS - sum(work.days.map(({ amount }) => amount));
        for (const { id, here, open } of labourOf(scene, deliveries, crafts).cottages) {
            const trade = scene.homes.find(home => home.id === id)?.trade;
            const craft = crafts.find(candidate => candidate.trade === trade);
            const own = craft === undefined ? 0 : craftDaysOf(scene, craft);
            // The days beyond that are on record in `data/estimates/open-grain.json`.
            expect(own + here + open, id).toBeLessThanOrEqual(free * 1.1);
        }
    });
});

test('the card of a cottage says how many days are paid, and that is enough in a middling year', () => {
    const lines = worksOf(loadScene(DATA, 'duessel'), deliveries, crafts);
    expect(lines['kotten-ost-1']?.join(' ')).toMatch(/Im Dorf gibt es davon etwa \d{3}/);
    expect(lines['duessel']).toEqual([]);
});

test('after a bad harvest employers are missing', () => {
    expect(labourOf(loadScene(DATA, 'duessel'), deliveries, crafts, 3).open).toBeGreaterThan(100);
});

/** A new farm or village that gives work changes these numbers. Update with `pnpm vitest run labour -u` and say why. */
test('the open days of every village are on record', async () => {
    const record = Object.fromEntries(
        settlementIds(DATA).map(id => {
            const { needed, open, cottages } = labourOf(loadScene(DATA, id), deliveries, crafts);
            return [
                id,
                {
                    needed: Math.round(needed),
                    open: Math.round(open),
                    cottages: Object.fromEntries(cottages.map(cottage => [cottage.id, Math.round(cottage.open)])),
                },
            ];
        })
    );
    await expect(`${JSON.stringify(record, undefined, 2)}\n`).toMatchFileSnapshot(`${DATA}/estimates/open-work.json`);
});
