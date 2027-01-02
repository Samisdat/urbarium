import { describe, expect, it } from 'vitest';

import { connect, minutesBetween } from './neighbours.ts';

import type { Hamlet, Records } from './ledger.ts';
import type { Settled } from './neighbours.ts';
import type { Craft } from '@urbarium/data';
import type { Part } from '@urbarium/scene';

const why = { reason: 'Darum.', sources: [] };
const mill: Craft = {
    ...{ id: 'mahllohn', name: 'Mahllohn', trade: 'mueller', pay: { share: 0.0625 }, rent: 0, days: 80 },
    occurrence: why,
    amount: why,
};
const records: Records = { deliveries: [], crafts: [mill], means: [], purses: [], lords: {} };

const village = (name: string, east: number, ranks: readonly NonNullable<Part['rank']>[], hasMill = false): Settled => {
    const parts = ranks.map((rank, index): Part => ({
        ...{ id: `${name}-${index}`, name, kind: 'hof', by: 'hand', reason: 'Darum.', things: [], rank },
    }));
    const homes: Hamlet['homes'] = hasMill ? [{ id: `${name}-0`, trade: 'mueller' }] : [];
    return { id: name, at: [east, 0], scene: { name, parts, homes, furlongs: [], manor: undefined } };
};

describe('minutesBetween', () => {
    it('adds a quarter to the straight line', () => {
        expect(minutesBetween([0, 0], [3200, 0])).toBeCloseTo(60);
    });
});

describe('connect', () => {
    it('sends everybody without a mill to the nearest one', () => {
        const [nearest, , without] = connect(
            [
                village('Nah', 1000, ['koetter'], true),
                village('Fern', 4000, ['koetter'], true),
                village('Ohne', 0, ['bauer']),
            ],
            records
        );
        expect(without?.links).toContainEqual(
            expect.objectContaining({ village: 'Nah', isOut: true, what: 'Mahllohn' })
        );
        expect(nearest?.scene.orders).toEqual([{ trade: 'mueller', tonnes: 6 * 0.25 * 0.0625 }]);
    });

    it('leaves out what is further than two hours', () => {
        const [, without] = connect([village('Fern', 7000, ['koetter'], true), village('Ohne', 0, ['bauer'])], records);
        expect(without?.links).toEqual([]);
    });

    it('lets cottagers work for neighbours who can pay, and no further than one hour', () => {
        const all = [
            village('Arm', 0, ['koetter']),
            village('Reich', 3000, ['fronhof']),
            village('Weit', 3500, ['fronhof']),
        ];
        const [poor, rich, far] = connect(all, { ...records, crafts: [] });
        expect(poor?.links).toMatchObject([{ village: 'Reich', isOut: true, what: 'Tagelöhner' }]);
        expect(poor?.scene.abroad?.[4]?.earned).toBeCloseTo(1.25 / 0.9 - 0.52);
        expect(rich?.scene.abroad?.[4]?.paid).toBe(poor?.scene.abroad?.[4]?.earned);
        expect(far?.links).toEqual([]);
    });
});
