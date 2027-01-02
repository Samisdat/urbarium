import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { readMeans } from './means.ts';

const WHY = '{ reason: Darum., sources: [karte] }';
const write = ({ sold = 1, pence = 8, spent = 5, days = 100, rent = 'Zins', parts = '' } = {}) =>
    `---\nname: Hof\nhouse: bauer\nherd: { in: [{ name: Lamm, animal: schaf, amount: 2, cause: taetigkeit }], out: [{ name: Schaf, animal: schaf, amount: ${sold}, cause: tausch }], why: ${WHY} }\nmoney: { in: [{ name: Schaf, amount: ${pence}, cause: tausch, sells: vieh }], out: [{ name: Zins, amount: ${spent}, cause: pflicht }], why: ${WHY} }\nrent: ${rent}\nwork: { hands: 1, days: [{ name: Acker, amount: ${days}${parts} }], why: ${WHY} }\n---\n`;
const read = (...files: string[]) =>
    readMeans((_, __, parse) => files.map((markdown, index) => parse(`hof-${index}`, markdown)));

describe('readMeans', () => {
    it('reads the accounts and collects the sources', () => {
        const { means, errors, references } = read(write());
        expect(means).toMatchObject([{ house: 'bauer', rent: 'Zins' }]);
        expect(errors).toEqual([]);
        expect(references).toHaveLength(3);
    });

    it('refuses what cannot be', () => {
        expect(() => read(write({ sold: 3 }))).toThrow('mehr Tiere gehen');
        expect(() => read(write({ sold: 2 }))).toThrow('verkauft Tiere für 16 Pfennige, bekommt aber 8');
        expect(() => read(write({ spent: 10 }))).toThrow('mehr Geld aus');
        expect(() => read(write({ days: 300 }))).toThrow('mehr Tage');
        expect(() => read(write({ rent: 'Pacht' }))).toThrow('„Pacht“ steht nicht');
        expect(() => read(write({ parts: ', parts: [{ activity: pfluegen, amount: 99 }]' }))).toThrow(
            'die Teile von „Acker“'
        );
    });

    it('wants every kind of house once', () => {
        expect(read(write(), write()).errors).toEqual(['means/hof-1: „bauer“ gibt es schon']);
        const { means, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(means).toHaveLength(6);
    });
});
