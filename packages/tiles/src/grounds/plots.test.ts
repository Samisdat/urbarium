import { areaOf } from '@urbarium/scene';
import { loadScene } from '@urbarium/scene/load';
import { expect, test } from 'vitest';

import { DATA_DIR } from '../fingerprint.ts';
import { agesOf, plotsOf } from './plots.ts';

import type { Position } from '@urbarium/scene';

test('a wood falls into plots of the same size that leave nothing over', () => {
    const wood: Position[] = [
        [364_000, 5_680_000],
        [364_400, 5_680_050],
        [364_420, 5_680_200],
        [364_050, 5_680_180],
    ];
    const plots = plotsOf(wood, 5).map(areaOf);
    expect(plots).toHaveLength(5);
    for (const size of plots) expect(size).toBeCloseTo(areaOf(wood) / 5, -2);
});

test('one plot falls every year, and neighbours differ', () => {
    const ages = agesOf(20, 6);
    expect(ages.toSorted((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, index) => index));
    expect(ages.slice(1).every((age, index) => Math.abs(age - (ages[index] ?? 0)) >= 7)).toBe(true);
});

test('the coppice of Düssel has a plot for every year', () => {
    const ages = loadScene(DATA_DIR, 'duessel').grounds.flatMap(({ age }) => (age === undefined ? [] : [age]));
    expect(ages.toSorted((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, index) => index));
});
