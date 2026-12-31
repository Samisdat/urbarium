import { resolve } from 'node:path';

import { FARMS } from '@urbarium/data/economy';
import { loadScene } from '@urbarium/scene/load';
import { expect, test } from 'vitest';

import { residentOf, tiesOf } from './residents.ts';
import { storyOf } from './story.ts';

const scene = loadScene(resolve(import.meta.dirname, '../../../../data'), 'duessel');
const everybody = scene.households.flatMap(house => house.residents.map(person => ({ person, house })));

test('every life has joy, something to love and a sorrow, and never starts with the sorrow', () => {
    for (const neighbour of everybody) {
        const { life, treasure, joy } = storyOf(scene, neighbour);
        expect(life.length, neighbour.person.id).toBeGreaterThanOrEqual(4);
        expect(treasure, neighbour.person.id).toBeDefined();
        expect(joy, neighbour.person.id).toBeDefined();
        expect(life[0]).not.toContain('gestorben');
        expect(life.join(' ')).not.toMatch(/[{}]|undefined|\s{2}/);
    }
});

test('no life knows what comes after the year of the map', () => {
    for (const neighbour of everybody) {
        const years =
            storyOf(scene, neighbour)
                .life.join(' ')
                .match(/\b1\d{3}\b/g) ?? [];
        expect(years.every(year => Number(year) <= scene.year)).toBe(true);
    }
});

test('every tie leads there and back', () => {
    for (const neighbour of everybody) {
        for (const { other } of tiesOf(scene, neighbour)) {
            expect(residentOf(scene, other.person.id)).toBeDefined();
            const back = tiesOf(scene, other).map(tie => tie.other.person.id);
            expect(back, `${neighbour.person.id} and ${other.person.id}`).toContain(neighbour.person.id);
        }
    }
});

test('the farms have as many people as the balance of grain feeds', () => {
    for (const { id, rank } of scene.parts) {
        const house = scene.households.find(other => other.id === id);
        if (house !== undefined) expect(house.residents.length, id).toBe(FARMS[rank ?? 'bauer'].people);
    }
});
