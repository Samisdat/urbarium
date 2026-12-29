import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { unknownReceivers } from './obligation.ts';
import { readPeriod } from './period.ts';
import { parsePlace } from './place.ts';

const DATA = new URL('../../../data', import.meta.url).pathname;
const PERIOD = readPeriod(DATA);

const place = (block: string, lord = '- lord: stift\n') => `---
name: Testhof
kind: hof
${block}
statements:
  position:
    ground: bau
    sources: [test]
precision:
  um 1150: { from: 1101, to: 1200, resolution: anlage }
---

## Lage

- east: 364429
- north: 5680777
- level: belegt
- reason: Test

## Nennung um 1150

- source: test
- page: 12
${lord}
Der Hof zahlt.
`;
const parse = (markdown: string) => {
    const parsed = parsePlace('testhof', markdown, () => false, PERIOD);
    if (parsed === undefined) throw new Error('kein Ort');
    return parsed;
};
const due = (fields: string, lord?: string) => parse(place(`dues:\n  um 1150:\n    - { ${fields} }`, lord)).dues;
const service = (fields: string) => parse(place(`services:\n  um 1150:\n    - { ${fields} }`)).services;

describe('dues (ADR 0018)', () => {
    it('go to the lord of the mention and keep its years', () => {
        expect(due('good: roggen, amount: 30, unit: scheffel')).toMatchObject([
            { good: 'roggen', amount: 30, to: 'stift', mention: { from: 1101, to: 1200 } },
        ]);
    });

    it('can go to someone else, from several people who owe the same', () => {
        expect(due('good: huhn, amount: 2, from: [Rutbert, Gevehard], to: testhof')).toMatchObject([
            { from: ['Rutbert', 'Gevehard'], to: 'testhof' },
        ]);
        expect(due('good: zehnt, from: 4 Hufen, to: testhof')).toMatchObject([{ from: ['4 Hufen'] }]);
    });

    it('can allow something else instead', () => {
        expect(due('good: schwein, amount: 1, every: 2, or: { good: geld, amount: 6, unit: pfennig }')).toMatchObject([
            { every: 2, or: { good: 'geld', amount: 6 } },
        ]);
    });

    it.each([
        ['an unknown good', 'good: gold'],
        ['money without a coin', 'good: geld, amount: 6'],
        ['goods counted in coins', 'good: roggen, amount: 6, unit: pfennig'],
        ['a unit without an amount', 'good: roggen, unit: scheffel'],
        ['a wrong substitute', 'good: schwein, or: { good: geld, amount: 6, unit: scheffel }'],
        ['a service paid off in kind', 'good: huhn, instead: frondienst'],
        ['a purpose for goods', 'good: huhn, for: schiff'],
        ['doubts about a missing unit', 'good: huhn, amount: 2, unsure: unit'],
        ['doubts about a missing amount', 'good: huhn, unsure: amount'],
        ['the same payer twice', 'good: huhn, from: [Rutbert, Rutbert]'],
        ['every year spelled out', 'good: huhn, every: 1'],
        ['an unknown field', 'good: huhn, menge: 2'],
    ])('refuse %s', (_, fields) => {
        expect(() => due(fields)).toThrow();
    });

    it('need a receiver', () => {
        expect(() => due('good: huhn', '')).toThrow('ist „to“ nötig');
        expect(unknownReceivers([{ id: 'testhof', dues: due('good: huhn'), services: [] }], () => false)).toEqual([
            'testhof: Empfänger „stift“ ist weder Grundherr noch Ort',
        ]);
    });

    it('need the mention that proves them', () => {
        const other = place('dues:\n  um 1160:\n    - { good: huhn }');
        expect(() => parse(other)).toThrow('Abgaben: die Nennung um 1160 gibt es nicht');
    });
});

describe('services (ADR 0018)', () => {
    it('are due a number of times or whenever the lord asks', () => {
        expect(service('service: beherbergen, times: 3')).toMatchObject([{ times: 3, to: 'stift' }]);
        expect(service('service: fuhren, times: jederzeit, from: alle')).toMatchObject([{ from: ['alle'] }]);
    });

    it('can be due every week of a season', () => {
        expect(service('service: holz-liefern, amount: 2, per: woche, during: Bittage bis Andreas')).toMatchObject([
            { amount: 2, per: 'woche', during: 'Bittage bis Andreas' },
        ]);
    });

    it.each([
        ['an unknown service', 'service: singen'],
        ['more months than a year has', 'service: pferd-fuettern, months: 13'],
        ['an unclear number', 'service: fuhren, times: oft'],
    ])('refuse %s', (_, fields) => {
        expect(() => service(fields)).toThrow();
    });
});

describe('Hetterscheidt', () => {
    const hof = loadDataset(DATA).places.find(({ id }) => id === 'hetterscheidt');

    it('takes the tithe of 25 Hufen', () => {
        const hufen = hof?.dues
            .filter(({ good }) => good === 'zehnt')
            .map(({ from }) => Number.parseInt(from?.[0] ?? '', 10));
        expect(hufen?.reduce((sum, count) => sum + count, 0)).toBe(25);
    });

    it('names ten people who pay', () => {
        const payers = hof?.dues.filter(({ good }) => good !== 'zehnt').flatMap(({ from }) => from ?? []);
        expect(new Set(payers?.filter(name => !name.startsWith('ein Stück Land'))).size).toBe(10);
    });
});

describe('the farms that pay to Kalkhoven', () => {
    const { places } = loadDataset(DATA);

    it.each([
        ['ruetzkausen', 6, 158.5],
        ['flandersbach', 6, 94],
        ['katernberg', 2, 63],
    ])('%s: %i payers owe %f pennies in all', (id, payers, pennies) => {
        const money = places.find(place => place.id === id)?.dues.filter(({ good }) => good === 'geld') ?? [];
        expect(new Set(money.flatMap(({ from }) => from ?? [])).size).toBe(payers);
        expect(money.reduce((sum, { amount = 0, from = [] }) => sum + amount * from.length, 0)).toBe(pennies);
        expect(money.every(({ to }) => to === 'kalkhoven')).toBe(true);
    });
});
