import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { assumptionsOf, previewOf, readSettlements } from './settlement.ts';

const { places, period } = loadDataset(resolve(import.meta.dirname, '../../../data'));
const RENT = '{ value: 37.5, basis: aussage, mention: ruetzkausen#um 1150, payer: Adalbert }';
const write = ({ lord = 'abtei-werden', rent = RENT, second = 'dorf-kotten', rank = 'koetter' } = {}) => `---
name: Dorf
place: dorf
kind: weiler
stage: 1
houses:
  - id: dorf-hof
    name: Hof
    rank: { value: bauer, basis: annahme, reason: Darum., sources: [buch], accepted: '2027-01-02' }
    rent: ${rent}
  - id: ${second}
    name: Kotten
    rank: { value: ${rank}, basis: annahme, reason: Deshalb., sources: [] }
    craft: { value: schmied, basis: annahme, reason: Jemand schmiedet., sources: [] }
lords: [{ lord: ${lord}, share: alles, basis: aussage, mention: ruetzkausen#um 1150 }]
ties: []
open: []
---
`;
const read = (markdown: string) =>
    readSettlements({
        readAll: (_, __, parse) => [parse('dorf', markdown)],
        placeExists: place => place === 'dorf',
        projectionExists: rule => rule === 'einzelhof',
        places,
        period,
        families: [{ id: 'von-dorf' }],
        lords: { 'abtei-werden': {}, 'stift-gerresheim': {} },
    });

describe('readSettlements', () => {
    it('collects the sources and counts what Bastian has not agreed to', () => {
        const { settlements, ...rest } = read(write());
        expect(rest).toEqual({ errors: [], references: [{ id: 'settlements/dorf', source: 'buch' }] });
        expect(settlements.map(assumptionsOf)).toEqual([{ all: 3, accepted: 1 }]);
    });

    it('refuses a statement that the mention does not make', () => {
        expect(read(write({ rent: RENT.replace('37.5', '38') })).errors).toEqual([
            'settlements/dorf: dorf-hof, rent: „Adalbert“ zahlt nach „ruetzkausen#um 1150“ 37.5 Pfennige, hier stehen 38',
        ]);
        expect(read(write({ rent: RENT.replace('um 1150', '1151') })).errors).toEqual([
            'settlements/dorf: dorf-hof, rent: Nennung „ruetzkausen#1151“ gibt es nicht',
        ]);
        expect(read(write({ lord: 'stift-gerresheim' })).errors).toEqual([
            'settlements/dorf: Grundherr „stift-gerresheim“: „ruetzkausen#um 1150“ nennt „abtei-werden“ als Herrn',
        ]);
        expect(read(write({ lord: 'niemand' })).errors).toContain(
            'settlements/dorf: Grundherrn „niemand“ gibt es nicht'
        );
    });

    it('refuses a value without a basis', () => {
        expect(() => read(write({ rent: '{ value: 3 }' }))).toThrow();
        expect(() => read(write({ rent: '{ value: 3, basis: annahme, sources: [] }' }))).toThrow();
    });

    it('wants ids that begin with the settlement and exist once', () => {
        expect(() => read(write({ second: 'kotten' }))).toThrow('muss mit „dorf-“ beginnen');
        expect(() => read(write({ second: 'dorf-hof' }))).toThrow('gibt es zweimal');
    });

    it('takes farms that a rule worked out, if the rule exists and they say where they stand', () => {
        const farm = (rule: string, at = '\n    at: [360000, 5680000]') =>
            write()
                .replace('place: dorf\n', '')
                .replace('name: Hof', `name: Hof${at}`)
                .replace('name: Kotten', `name: Kotten${at}`)
                .replace(
                    "basis: annahme, reason: Darum., sources: [buch], accepted: '2027-01-02'",
                    `basis: regel, rule: ${rule}, reason: Darum., sources: []`
                );
        expect(read(farm('einzelhof')).errors).toEqual([]);
        expect(read(farm('wunsch')).errors).toEqual(['settlements/dorf: dorf-hof, Regel „wunsch“ gibt es nicht']);
        expect(() => read(farm('einzelhof', ''))).toThrow('braucht jedes Haus „at“');
    });

    it('knows places that the lot chose, and only for houses that say where they stand', () => {
        const placed = '\n    placed: { basis: wurf, lot: los-1303, reason: Gewürfelt., sources: [karte] }';
        const spot = '\n    at: [360000, 5680000]';
        const { references, errors } = read(write().replace('name: Hof', `name: Hof${spot}${placed}`));
        expect(errors).toEqual([]);
        expect(references).toContainEqual({ id: 'settlements/dorf', source: 'karte' });
        expect(() => read(write().replace('name: Hof', `name: Hof${placed}`))).toThrow('„placed“ braucht „at“');
    });

    it('gives a craft only to a cottager', () => {
        expect(() => read(write({ rank: 'bauer' }))).toThrow('ein Gewerk hat nur ein Kötter');
    });

    it('wants to know what a manor gets, once it has an economy', () => {
        const manor = write().replace('kind: weiler', 'kind: fronhof').replace('stage: 1', 'stage: 2');
        expect(() => read(manor)).toThrow('ein Fronhof braucht');
    });

    it('wants a family of knights for a castle, and one that exists', () => {
        const castle = write().replace('kind: weiler', 'kind: burg');
        expect(() => read(castle)).toThrow('„knights“ fehlt');
        const of = (family: string) =>
            read(castle.replace('name: Hof', `name: Hof\n    knights: { family: ${family}, wifeFrom: offen }`)).errors;
        expect(of('von-dorf')).toEqual([]);
        expect(of('von-stadt')).toEqual(['settlements/dorf: Familie „von-stadt“ gibt es nicht']);
    });

    it('lets only houses of the settlement plough together', () => {
        const team = (other: string) => write().replace('name: Kotten', `name: Kotten\n    team: [${other}]`);
        expect(read(team('dorf-hof')).errors).toEqual([]);
        expect(() => read(team('dorf-kotten'))).toThrow('kann nicht mitpflügen');
        expect(() => read(team('anderswo'))).toThrow('kann nicht mitpflügen');
    });

    it('refuses an id that another settlement has', () => {
        const known = [write(), write()];
        const { errors } = readSettlements({
            readAll: (_, __, parse) => known.map(markdown => parse('dorf', markdown)),
            placeExists: () => true,
            projectionExists: () => true,
            places,
            period,
            families: [],
            lords: { 'abtei-werden': {} },
        });
        expect(errors).toContain('settlements/dorf: „dorf-hof“ gibt es auch in einer anderen Siedlung');
    });
});

describe('previewOf', () => {
    const houses = (value: 'bauer' | 'koetter' | 'fronhof', count: number) =>
        Array.from({ length: count }, () => ({
            rank: { value, basis: 'annahme' as const, reason: 'Darum.', sources: [] },
        }));

    it('keeps what is left apart from what is lacking', () => {
        const { left, lacking } = previewOf({ houses: [...houses('fronhof', 1), ...houses('koetter', 2)] });
        expect(left).toBeGreaterThan(1);
        expect(lacking).toBeCloseTo(2 * previewOf({ houses: houses('koetter', 1) }).lacking);
    });

    it('counts nearly one tonne for every cottage, with what spoils', () => {
        expect(previewOf({ houses: houses('koetter', 4) }).lacking).toBeCloseTo(4 * (1.25 / 0.9 - 0.52));
    });

    it('reads all settlements that come next', () => {
        const { settlements, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(settlements.map(({ id }) => id)).toEqual(
            expect.arrayContaining(['ruetzkausen', 'sonnborn', 'wuelfrath'])
        );
    });

    /**
     * Tonnes that a named village lacks as a whole. An entry here is an open question to Bastian, not a solution. Single
     * cottages live on work for their neighbours, which the ledger checks.
     */
    it('feeds everybody in a middling year, but for the gaps that are known', () => {
        const { settlements } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        const gaps = settlements
            .filter(({ stage, place }) => stage < 4 && place !== undefined)
            .flatMap(settlement => {
                const { left, lacking } = previewOf(settlement);
                return left >= lacking ? [] : [[settlement.id, Math.round((lacking - left) * 10) / 10]];
            });
        expect(Object.fromEntries(gaps)).toEqual({});
    });
});
