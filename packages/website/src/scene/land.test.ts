import { resolve } from 'node:path';

import { loadScene } from '@urbarium/scene/load';
import { expect, test } from 'vitest';

import { landAt, middleOfGround, plotFacts, plotsIn, useOf } from './land.ts';
import { ringsOf, selectionAt } from './things.ts';

const scene = loadScene(resolve(import.meta.dirname, '../../../../data'), 'duessel');

test('a tap in the wood finds the plot, and the picture marks it', () => {
    for (const plot of plotsIn(scene)) {
        const { east, north } = middleOfGround(plot, scene);
        expect(landAt(scene, [east, north])).toBe(plot.id);
        const selected = { kind: 'land', id: plot.id } as const;
        expect(ringsOf(scene, selected)).toEqual(plot.rings);
    }
    expect(plotsIn(scene).length).toBeGreaterThan(3);
});

test('every spot of the picture leads somewhere, and none beyond it', () => {
    const { west, east, south, north } = scene.bounds;
    for (let x = west + 8; x < east; x += 32)
        for (let y = south + 8; y < north; y += 32) expect(selectionAt(scene, [x, y], 0.1)).toBeDefined();
    expect(selectionAt(scene, [west - 5000, south], 0.1)).toBeUndefined();
});

test('what is neither field nor wood nor meadow is pasture', () => {
    expect(useOf(scene, 'weide')).toBe('weide');
    expect(useOf(scene, 'schlag-1')).toBe('niederwald');
});

test('a plot tells when the axe came and when it comes again', () => {
    const [youngest] = plotsIn(scene);
    if (youngest === undefined) throw new Error('no plot');
    const facts = plotFacts({ ...youngest, age: 0 }, 1303);
    expect(facts.name).toBe('Niederwald, frisch geschlagen');
    expect(facts.cut).toBe('Zuletzt im Winter 1302/03, wieder im Winter 1322/23.');
    expect(plotFacts({ ...youngest, age: 3 }, 1303).cut).toContain('Winter 1299/00');
});
