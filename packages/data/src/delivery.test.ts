import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { readDeliveries } from './delivery.ts';
import { grainOf, needOf, surplusOf } from './economy.ts';
import { loadDataset } from './load.ts';

const LINK = '{ reason: Darum., sources: [karte] }';
const write = ({ tonnes = 1.5, to = 'hof', farms = '{ grosser-bauer: 1 }' } = {}) =>
    `---\nname: Abgabe\ngood: korn\ntonnes: ${tonnes}\nfrom: { settlement: Weiler, farms: ${farms}, reason: Darum., sources: [] }\nto: ${to}\noccurrence: ${LINK}\namount: ${LINK}\n---\n`;
const read = (markdown: string) =>
    readDeliveries({
        readAll: (_, __, parse) => [parse('abgabe', markdown)],
        placeExists: id => id === 'hof',
        lords: { stift: {} },
        families: [{ id: 'von-hof' }],
    });

describe('the grain of a farm', () => {
    it('feeds a farmer, but hardly leaves him anything', () => {
        expect(grainOf(10)).toBeCloseTo(2.6);
        expect(needOf('bauer')).toBeCloseTo(2.3 / 0.9);
        // A tenth spoils in store, and he shares his team.
        expect(surplusOf('bauer')).toBeCloseTo(2.6 - 1.9 / 0.9);
        expect(surplusOf('koetter')).toBe(0);
    });
});

describe('readDeliveries', () => {
    it('takes what the farms have left and collects the sources', () => {
        const { deliveries, errors, references } = read(write());
        expect(deliveries).toMatchObject([{ id: 'abgabe', tonnes: 1.5, to: 'hof' }]);
        expect(errors).toEqual([]);
        expect(references).toHaveLength(2);
    });

    it('refuses more than the farms have left', () => {
        expect(() => read(write({ tonnes: 3 }))).toThrow('Weiler hat nur 1.8 t übrig');
        expect(() => read(write({ farms: '{ bauer: 2 }' }))).toThrow('soll 1.5 t geben');
    });

    it('knows the receiver, a place, a lord or a family', () => {
        expect(read(write({ to: 'stift' })).errors).toEqual([]);
        expect(read(write({ to: 'von-hof' })).errors).toEqual([]);
        expect(read(write({ to: 'niemand' })).errors).toEqual([
            'deliveries/abgabe: Empfänger „niemand“ ist weder Ort noch Grundherr noch Familie',
        ]);
    });

    it('is part of the data', () => {
        const { deliveries, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(deliveries.map(({ to }) => to)).toContain('hof-duessel');
    });
});
