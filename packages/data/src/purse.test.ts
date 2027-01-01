import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { readPurses, spentOf } from './purse.ts';

const LINK = '{ reason: Darum., sources: [karte] }';
const write = ({ price = 8, from = 'graf', family = 'von-hof' } = {}) =>
    `---\nname: Geld\nfamily: ${family}\nincome: { name: Burglehen, marks: 5, from: ${from}, occurrence: ${LINK}, amount: ${LINK} }\ncosts:\n  - { name: Pferd, marks: ${price}, years: 4, reason: Darum., sources: [] }\n  - { name: Salz, marks: 1, years: 1, reason: Darum., sources: [] }\n---\n`;
const read = (markdown: string) =>
    readPurses({
        readAll: (_, __, parse) => [parse('geld', markdown)],
        lords: { graf: {} },
        families: [{ id: 'von-hof' }],
    });

describe('readPurses', () => {
    it('spreads a price over the years it lasts', () => {
        const { purses, errors, references } = read(write());
        expect(purses.map(spentOf)).toEqual([3]);
        expect(errors).toEqual([]);
        expect(references).toHaveLength(2);
    });

    it('refuses a family that spends more than it gets', () => {
        expect(() => read(write({ price: 20 }))).toThrow('6.0 Mark Ausgaben bei 5 Mark Einkommen');
    });

    it('knows the family and the lord who pays', () => {
        expect(read(write({ family: 'niemand', from: 'keiner' })).errors).toEqual([
            'purses/geld: Familie „niemand“ gibt es nicht',
            'purses/geld: Grundherr „keiner“ gibt es nicht',
        ]);
    });

    it('is part of the data', () => {
        const { purses, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(purses.map(({ family }) => family)).toContain('von-duessel');
    });
});
