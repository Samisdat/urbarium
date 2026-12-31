import { expect, test } from 'vitest';

import { roofsOf, thingAt, yardAt } from './hit.ts';

import type { Part, Thing } from './thing.ts';

const common = { origin: 'ergaenzt' } as const;
const things: Thing[] = [
    { ...common, id: 'hofplatz', kind: 'hofplatz', at: [0, 0], angle: 0, size: [40, 30] },
    { ...common, id: 'haus', kind: 'wohnstallhaus', at: [0, 0], angle: 90, size: [16, 6], height: 2, ridge: 8 },
    { ...common, id: 'huhn', kind: 'huhn', at: [10, 0], radius: 0.2 },
    {
        ...common,
        id: 'zaun',
        kind: 'zaun',
        line: [
            [-20, 15],
            [20, 15],
            [20, -15],
            [-20, -15],
        ],
        width: 0.4,
    },
];
const farm: Part = { id: 'hof', name: 'Hof', kind: 'hof', by: 'hand', reason: 'Test', things };
const idAt = (x: number, y: number, reach = 2) => thingAt([farm], [x, y], reach)?.thing.id;

test('a turned house is hit where it stands', () => {
    expect(idAt(0, 7, 0)).toBe('haus');
    expect(idAt(7, 0, 0)).toBe('hofplatz');
});

test('a small thing needs no exact finger, and open ground comes last', () => {
    expect(idAt(11.5, 0)).toBe('huhn');
    expect(idAt(5, -14)).toBe('zaun');
    expect(idAt(15, 8)).toBe('hofplatz');
    expect(idAt(100, 100)).toBeUndefined();
});

test('between things lies the farm', () => {
    expect(yardAt([farm], [5, 4])?.id).toBe('hof');
    expect(yardAt([farm], [50, 4])).toBeUndefined();
});

test('a roof rises above the ground, a yard does not', () => {
    const roofs = roofsOf([farm]);
    expect(roofs([0, 5])).toBe(5);
    expect(roofs([15, 8])).toBe(0);
});
