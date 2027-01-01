import { resolve } from 'node:path';

import { loadDataset, WORKDAYS } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, it, test } from 'vitest';

import { labourOf, sharesOf, worksOf } from './labour.ts';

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

    it('leaves the cottagers enough days for craft and wages', () => {
        const work = means.find(({ house }) => house === 'koetter')?.work ?? { hands: 0, days: [] };
        const free = work.hands * WORKDAYS - sum(work.days.map(({ amount }) => amount));
        for (const { id, here, open } of labourOf(scene, deliveries, crafts).cottages) {
            const trade = scene.homes.find(home => home.id === id)?.trade;
            const own = crafts.find(craft => craft.trade === trade)?.days ?? 0;
            expect(own + here + open, id).toBeLessThanOrEqual(free);
        }
    });
});

test('the card of a cottage says that an employer is missing', () => {
    const lines = worksOf(loadScene(DATA, 'duessel'), deliveries, crafts);
    expect(lines['kotten-ost-1']?.join(' ')).toContain('Arbeitgeber offen');
    expect(lines['duessel']).toHaveLength(1);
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
