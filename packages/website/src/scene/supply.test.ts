import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, it } from 'vitest';

import { balancesOf, suppliesOf } from './supply.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const scene = loadScene(DATA, 'duessel');
const { deliveries, families } = loadDataset(DATA);
const MANOR = 'hof-zu-duessel';

describe('the grain of Düssel (step 20)', () => {
    const manor = balancesOf(scene, deliveries).find(({ id }) => id === MANOR);
    if (manor === undefined) throw new Error('no manor');

    it('lets the manor give only what it has left or gets from others', () => {
        expect(manor.given).toBeGreaterThan(0);
        expect(manor.grown + manor.received - manor.needed).toBeGreaterThanOrEqual(manor.given);
    });

    it('needs the dues to have more than a little left, the own fields only carry the rent', () => {
        expect(manor.grown).toBeGreaterThan(manor.needed);
        expect(manor.grown - manor.needed - manor.given).toBeLessThan(1);
    });

    it('says so in words', () => {
        const lines = suppliesOf(scene, deliveries, { 'st-gereon': 'Stift St. Gereon in Köln' })[MANOR];
        expect(lines).toHaveLength(4);
        expect(lines?.[1]).toContain('nicht gezeichnet');
        expect(lines?.[2]).toContain('aus Ober- und Unterdüssel');
        expect(lines?.[3]).toContain('Stift St. Gereon in Köln');
    });
});

describe.each(settlementIds(DATA))('the knights of %s', village => {
    const site = loadScene(DATA, village);

    it('belong to an attested family and have nearly enough for themselves and their horses', () => {
        const seats = balancesOf(site, deliveries).filter(({ family }) => family !== undefined);
        expect(seats).toHaveLength(1);
        for (const { id, family, grown, received, needed, given } of seats) {
            expect(families.map(known => known.id)).toContain(family);
            // What is missing below that is on record in `data/estimates/open-grain.json`.
            expect((grown + received - given) / needed, id).toBeGreaterThan(0.9);
        }
    });
});
