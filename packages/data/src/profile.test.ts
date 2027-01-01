import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { previewOf, readProfiles } from './profile.ts';

const write = ({ trade = 'schmied', lord = 'stift', cottages = 1 } = {}) => `---
name: Dorf
place: dorf
kind: weiler
households:
  - { house: bauer, count: 2, reason: Darum., sources: [buch] }
  - { house: koetter, count: ${cottages}, reason: Darum., sources: [] }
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

    it('comes close to the village that is drawn: the manor of Düssel has 1.9 t left, four cottagers lack 4 t', () => {
        const { left } = previewOf({ households: [house('fronhof', 1)] });
        expect(Math.abs(left - 1.9)).toBeLessThan(1);
        expect(previewOf({ households: [house('koetter', 4)] }).lacking).toBeCloseTo(4, 0);
    });

    it('reads the three villages that come next', () => {
        const { profiles, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(profiles.map(({ id }) => id)).toEqual(['ruetzkausen', 'sonnborn', 'wuelfrath']);
    });
});
