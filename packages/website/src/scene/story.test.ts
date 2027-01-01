import { resolve } from 'node:path';

import { FARMS } from '@urbarium/data/economy';
import { PEOPLE } from '@urbarium/scene';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { describe, expect, test } from 'vitest';

import { residentOf, tiesOf } from './residents.ts';
import { lifeOf } from './story.ts';
import { manners, talesOf } from './tales.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');

describe.each(settlementIds(DATA))('the lives of %s', village => {
    const scene = loadScene(DATA, village);
    const everybody = scene.households.flatMap(house => house.residents.map(person => ({ person, house })));

    test('every life has something bright and never starts with a sorrow', () => {
        for (const neighbour of everybody) {
            const life = lifeOf(scene, neighbour);
            const tales = talesOf(scene, neighbour);
            expect(life.length, neighbour.person.id).toBeGreaterThanOrEqual(4);
            expect(tales[0]?.topic.tone, neighbour.person.id).toBe('hell');
            expect(life[0]).not.toContain('gestorben');
            expect(life.join(' ')).not.toMatch(/[{}]|undefined|\s{2}/);
        }
    });

    test('nobody is described in the words of somebody else', () => {
        const sentences = everybody.flatMap(neighbour =>
            manners(scene, neighbour).map(text => text.replace(/^(?:Er|Sie) /, ''))
        );
        expect(sentences.filter((text, index) => sentences.indexOf(text) !== index)).toEqual([]);
    });

    test('no life knows what comes after the year of the map', () => {
        for (const neighbour of everybody) {
            const years =
                lifeOf(scene, neighbour)
                    .join(' ')
                    .match(/\b1\d{3}\b/g) ?? [];
            expect(years.every(year => Number(year) <= scene.year)).toBe(true);
        }
    });

    test('a quarrel stands on both cards, a theft that nobody noticed names no thief', () => {
        for (const { person } of everybody) {
            for (const { topic, text, other } of person.tales) {
                if (other === undefined) continue;
                const back = residentOf(scene, other);
                if (back === undefined) throw new Error(`${other} does not live here`);
                const echo = talesOf(scene, back).find(told => told.topic.id === topic && told.other?.id === person.id);
                const isNamed = scene.characters.topics
                    .find(({ id }) => id === topic)
                    ?.texts.find(({ id }) => id === text)
                    ?.echo?.toLowerCase()
                    .includes('{wer}');
                expect(echo !== undefined, `${topic} of ${person.id}`).toBe(isNamed === true);
            }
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
        for (const { id, rank, host } of scene.parts) {
            const house = scene.households.find(other => other.id === id);
            const expected = host === undefined ? FARMS[rank ?? 'bauer'].people : PEOPLE.rittersitz;
            if (house !== undefined) expect(house.residents.length, id).toBe(expected);
        }
    });
});
