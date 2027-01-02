import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { ANIMALS } from '@urbarium/data/economy';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, it } from 'vitest';

import { minutesBetween, TO_WORK } from './neighbours.ts';
import { loadOf, peakIn, PEAKS } from './peaks.ts';
import { regionOf } from './region.ts';
import { storesIn, storesOf } from './stores.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const records = loadDataset(DATA);
const { places, villages, settlements } = records;
const scenes = settlementIds(DATA).map(id => loadScene(DATA, id));
const { drawn, outlines } = regionOf({ scenes, villages, settlements, places, records });
const all = [...drawn, ...outlines];
const books = all.flatMap(({ ledger }) => ledger.books);
const farmer = books.find(({ id }) => id === 'ruetzkausen-sigebodo');
if (farmer === undefined) throw new Error('no farmer');
const text = (record: unknown) => `${JSON.stringify(record, undefined, 2)}\n`;

describe('storesOf', () => {
    const of = (id: string) => storesOf(farmer).find(store => store.id === id);

    it('counts meat of what is slaughtered, wool of what is shorn and woven, and the land for hay and wood', () => {
        expect(of('fleisch')?.made).toBe(60 + 37);
        expect(of('wolle')).toMatchObject({ made: expect.closeTo(3.5), used: expect.closeTo(4.32) });
        expect(of('flachs')?.used).toBeCloseTo(4.32);
        expect(of('heu')?.hectares).toBeCloseTo((1100 + 3 * 900 + 5 * 150) / 1500);
        expect(of('holz')?.hectares).toBeCloseTo(3);
    });

    it('sells no more cheese than the cows give', () => {
        expect(of('kaese')).toMatchObject({ made: expect.closeTo(76.38), sold: expect.closeTo(33.6) });
        for (const book of books) {
            const { made = 0, sold = 0 } = storesOf(book).find(({ id }) => id === 'kaese') ?? {};
            expect(sold, book.id).toBeLessThanOrEqual(made);
        }
    });

    it('lets pigs grow up before they go', () => {
        for (const { id, animals, herd } of books) {
            const gone = herd.out
                .filter(({ animal }) => animal === 'schwein')
                .reduce((sum, { amount }) => sum + amount, 0);
            expect(gone, id).toBeLessThanOrEqual(animals.schwein / ANIMALS.schwein.years + 1e-6);
        }
    });

    it('gives the smith wood for a kiln', () => {
        const smith = books.find(({ craft }) => craft === 'Schmiede');
        expect(smith && storesOf(smith).find(({ id }) => id === 'holz')?.used).toBe(4000 + 8000);
    });
});

describe('loadOf', () => {
    const [hay, harvest] = PEAKS;

    it('takes all of the harvest and a part of what is done every day', () => {
        const daily = (37 + 64 + 53 + 25 + 20 + 230 + 12) * ((5 * 6) / 250);
        expect(loadOf(farmer, harvest)).toMatchObject({
            needed: expect.closeTo(40 + 15 + daily),
            hands: expect.closeTo(3.5 * 30 * 1.2),
        });
    });

    /** In a middling year all of it has to get done (Bastian, 2027-01-02). */
    it('leaves everybody enough hands for the hay and the harvest, with cottagers up to an hour away', () => {
        for (const peak of [hay, harvest]) {
            const state = all.map(({ at, ledger }) => ({ at, name: ledger.village, ...peakIn(ledger.books, peak) }));
            const pairs = state
                .flatMap(from => state.map(to => ({ from, to, minutes: minutesBetween(from.at, to.at) })))
                .filter(({ minutes }) => minutes <= TO_WORK)
                .toSorted((a, b) => a.minutes - b.minutes);
            for (const { from, to } of pairs) {
                const days = Math.min(from.spare, to.lacking);
                from.spare -= days;
                to.lacking -= days;
            }
            for (const { name, lacking } of state) expect(lacking, `${name}, ${peak.name}`).toBeCloseTo(0);
        }
    });
});

/** Update both with `pnpm vitest run stores -u`, and tell Bastian when something gets worse. */
it('keeps on record what the villages make and need beside the four accounts', async () => {
    const round = (value: number) => Math.round(value);
    const record = Object.fromEntries(
        storesIn(books).map(({ id, made, used, sold, hectares }) => [
            id,
            {
                ...(made !== undefined && { made: round(made) }),
                ...(used !== undefined && { used: round(used) }),
                ...(sold !== undefined && { sold: round(sold) }),
                ...(hectares !== undefined && { hectares: round(hectares) }),
            },
        ])
    );
    await expect(text(record)).toMatchFileSnapshot(`${DATA}/estimates/stores.json`);
});

it('keeps on record how tight the hay and the harvest are, with long days and with usual ones', async () => {
    const days = (longer?: number) => (village: (typeof all)[number]) =>
        Object.fromEntries(
            PEAKS.map(peak => {
                const { lacking, spare } = peakIn(village.ledger.books, peak, longer);
                return [peak.id, { lacking: Math.round(lacking), spare: Math.round(spare) }];
            })
        );
    const record = Object.fromEntries(
        all.map(village => [village.id, { long: days()(village), usual: days(1)(village) }])
    );
    await expect(text(record)).toMatchFileSnapshot(`${DATA}/estimates/peaks.json`);
});
