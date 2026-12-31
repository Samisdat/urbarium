import { resolve } from 'node:path';

import { stripAt } from '@urbarium/scene';
import { loadScene } from '@urbarium/scene/load';
import { describe, expect, it } from 'vitest';

import { allStrips, factsOf, idOf, siblingsOf, stripOf } from './field.ts';

const scene = loadScene(resolve(import.meta.dirname, '../../../../data'), 'duessel');
const SPOT: [number, number] = [364_442, 5_680_985];

describe('a strip that somebody taps', () => {
    const strip = stripAt(scene.furlongs, SPOT);
    if (strip === undefined) throw new Error('no strip');

    it('keeps its name in the address of the card', () => {
        expect(stripOf(scene, idOf(strip))).toEqual(strip);
        expect(stripOf(scene, 'brache-1/99')).toBeUndefined();
        expect(stripAt(scene.furlongs, [364_385, 5_680_760])).toBeUndefined();
    });

    it('says what grows there, before, now and after', () => {
        const { name, today, before, after, harvest } = factsOf(strip);
        expect(name).toMatch(/^Brachfeld, Streifen \d+ von 10$/);
        expect(today).toContain('Unkraut');
        expect([before, after]).toEqual(['Hafer', 'Roggen, gesät im Oktober']);
        expect(harvest).toBeUndefined();
    });

    it('counts harvest, seed and tithe from the size', () => {
        const rye = allStrips(scene).find(({ furlong }) => furlong.field === 'winterfeld');
        if (rye === undefined) throw new Error('no rye');
        expect(factsOf(rye).harvest).toMatch(/^Rund [\d.]+ kg .* Saat .* Zehnt\.$/);
    });

    it('knows the other strips of the same farm, and none for a farm outside', () => {
        const owner = strip.furlong.owners?.[strip.index];
        const others = siblingsOf(scene, strip);
        expect(others.length).toBeGreaterThan(5);
        expect(others.every(({ furlong, index }) => furlong.owners?.[index] === owner)).toBe(true);
        const alone = allStrips(scene).find(({ furlong }) => furlong.owners === undefined);
        expect(alone && siblingsOf(scene, alone)).toEqual([]);
    });
});
