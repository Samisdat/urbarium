import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { FARMS } from '@urbarium/data/economy';
import { PEOPLE } from '@urbarium/scene';
import { loadScene } from '@urbarium/scene/load';
import { expect, test } from 'vitest';

import { contentsOf, entryFor, hitOf, idOfThing, nameOfThings, ringsOf, sameAs, selectionAt } from './things.ts';

import type { Position } from '@urbarium/scene';

const DATA = resolve(import.meta.dirname, '../../../../data');
const scene = loadScene(DATA, 'duessel');
const { almanac, villages } = loadDataset(DATA);

test('the almanac explains everything that stands in the village', () => {
    const missing = scene.parts
        .flatMap(({ things }) => things)
        .filter(thing => thing.kind !== 'hofplatz' && entryFor(almanac, thing) === undefined)
        .map(({ kind }) => kind);
    expect([...new Set(missing)]).toEqual([]);
});

test('a tap on a hen finds the hens of its farm', () => {
    const part = scene.parts.find(({ things }) => things.some(({ kind }) => kind === 'huhn'));
    const thing = part?.things.find(({ kind }) => kind === 'huhn');
    if (part === undefined || thing === undefined || !('at' in thing)) throw new Error('no hen');
    const selected = selectionAt(scene, thing.at, 0.1);
    expect(selected).toEqual({ kind: 'thing', id: idOfThing({ part, thing }) });
    const count = sameAs(part, thing).length;
    expect(count).toBeGreaterThan(1);
    expect(nameOfThings(thing, count)).toBe(`${count} Hühner`);
    expect(ringsOf(scene, selected)).toHaveLength(count);
});

test('everything of a farm is in its list, every kind of animal once', () => {
    for (const part of scene.parts) {
        const labels = contentsOf(part).map(({ thing }) => thing);
        for (const thing of labels) expect(hitOf(scene, idOfThing({ part, thing }))).toEqual({ part, thing });
        expect(labels.filter(({ kind }) => kind === 'huhn').length).toBeLessThanOrEqual(1);
    }
});

test('from far away a tap means something nearby, not something across the village', () => {
    expect(selectionAt(scene, [scene.bounds.west - 5000, scene.bounds.south], 5)).toBeUndefined();
});

test('the edge of a farm holds everything that stands on it', () => {
    const [edge = []] = ringsOf(scene, { kind: 'part', id: 'hof-strasse' });
    const things = scene.parts.find(({ id }) => id === 'hof-strasse')?.things ?? [];
    const isInside = ([x, y]: Position) =>
        edge.every(([bx, by], index) => {
            const [ax, ay] = edge.at(index - 1) ?? [bx, by];
            return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= -0.01;
        });
    expect(edge.length).toBeGreaterThan(3);
    expect(things.flatMap(thing => ('at' in thing ? [thing.at] : [])).every(isInside)).toBe(true);
});

test('the card of the village counts the same people as the farms', () => {
    // With the farm east of the Düssel, because the card counts its people among men and women too.
    const farms = scene.parts.filter(({ kind }) => kind === 'hof');
    const priest = FARMS.bauer.people;
    const knights = scene.parts.filter(({ host }) => host !== undefined).length * PEOPLE.rittersitz;
    const people = farms.reduce<number>((sum, { rank }) => sum + FARMS[rank ?? 'bauer'].people, priest + knights);
    expect(villages.find(({ id }) => id === scene.id)?.people).toBe(people);
});
