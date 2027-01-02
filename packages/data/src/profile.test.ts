import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { previewOf, readProfiles } from './profile.ts';

const write = ({ trade = 'schmied', lord = 'stift', cottages = 1, stage = 1, houses = '' } = {}) => `---
name: Dorf
place: dorf
kind: weiler
stage: ${stage}
households:
  - { house: bauer, count: 2, reason: Darum., sources: [buch] }
  - { house: koetter, count: ${cottages}, ${houses}reason: Darum., sources: [] }
lords: [{ lord: ${lord}, share: alles, reason: Darum., sources: [] }]
crafts:
  - { trade: ${trade}, reason: Darum., sources: [] }
  - { trade: hirte, reason: Darum., sources: [] }
ties: []
open: []
---
`;
const read = (markdown: string) =>
    readProfiles({
        readAll: (_, __, parse) => [parse('dorf', markdown)],
        placeExists: place => place === 'dorf',
        lords: { stift: {} },
    });

describe('readProfiles', () => {
    it('checks the lord and collects the sources', () => {
        expect(read(write({ cottages: 2 }))).toMatchObject({
            errors: [],
            references: [{ id: 'profiles/dorf', source: 'buch' }],
        });
        expect(read(write({ cottages: 2, lord: 'abtei' })).errors).toEqual([
            'profiles/dorf: Grundherrn „abtei“ gibt es nicht',
        ]);
    });

    it('gives every craft a cottage', () => {
        expect(() => read(write())).toThrow('mehr Gewerke als Kötter');
    });

    it('wants to know what a manor gets, once it has an economy', () => {
        const manor = write({ cottages: 2, stage: 2 }).replace('kind: weiler', 'kind: fronhof');
        expect(() => read(manor)).toThrow('ein Fronhof braucht');
    });

    it('wants a family of knights for a castle, and only there', () => {
        const castle = write({ cottages: 2 }).replace('kind: weiler', 'kind: burg');
        expect(() => read(castle)).toThrow('gehört zu einer Burg');
    });

    it('wants a name for every house of a village with an economy', () => {
        expect(() => read(write({ cottages: 2, stage: 2 }))).toThrow('braucht ab Stufe 2 Namen');
        expect(() => read(write({ cottages: 2, houses: 'houses: [{ name: Kotten }], ' }))).toThrow('1 Namen für 2');
    });
});

describe('previewOf', () => {
    const house = (kind: 'bauer' | 'koetter' | 'fronhof', count: number) => ({
        house: kind,
        count,
        reason: 'Darum.',
        sources: [],
    });

    it('keeps what is left apart from what is lacking', () => {
        const { households, left, lacking } = previewOf({ households: [house('fronhof', 1), house('koetter', 2)] });
        expect(households).toBe(3);
        expect(left).toBeGreaterThan(1);
        expect(lacking).toBeCloseTo(2 * previewOf({ households: [house('koetter', 1)] }).lacking);
    });

    it('counts more than one tonne for every cottage, with what spoils', () => {
        expect(previewOf({ households: [house('koetter', 4)] }).lacking).toBeCloseTo(4 * (1.5 / 0.9 - 0.52));
    });

    it('reads all villages that come next', () => {
        const { profiles, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(profiles.map(({ id }) => id)).toEqual(expect.arrayContaining(['ruetzkausen', 'sonnborn', 'wuelfrath']));
    });

    /** Tonnes that a village lacks as a whole. An entry here is an open question to Bastian, not a solution. */
    it('feeds everybody in a middling year, but for the gaps that are known', () => {
        const { profiles } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        const gaps = profiles.flatMap(profile => {
            const { left, lacking } = previewOf(profile);
            return left >= lacking ? [] : [[profile.id, Math.round((lacking - left) * 10) / 10]];
        });
        expect(Object.fromEntries(gaps)).toEqual({});
    });
});
