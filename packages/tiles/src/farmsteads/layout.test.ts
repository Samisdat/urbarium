import { isBox, isLine } from '@urbarium/scene';
import { describe, expect, it } from 'vitest';

import { joined, settle } from './layout.ts';

import type { Home } from './layout.ts';

describe('settle', () => {
    it.each(['koetter', 'bauer', 'grosser-bauer'] as const)(
        'draws everything of a %s, wherever the path comes from',
        rank => {
            for (const [x, y] of [
                [100, 0],
                [0, 100],
                [-100, 0],
                [-70, -70],
            ] as const) {
                const home: Home = { id: `hof-${x}-${y}`, name: 'Hof', rank, at: { x: 0, y: 0 }, reason: 'Test' };
                const { part, left, way } = settle(home, { farm: 0, points: [home.at, { x, y }] }, []);
                // An animal may find no room in a full yard, a building or a cart may not.
                expect(left.filter(kind => kind !== 'schwein')).toEqual([]);
                expect(part.things.some(thing => isBox(thing) && thing.kind === 'wohnstallhaus')).toBe(true);
                const access = part.things.find(thing => isLine(thing) && thing.kind === 'zugang');
                const [gate] = access !== undefined && isLine(access) ? access.line : [];
                // The gate looks towards the path, and the path ends where the yard begins.
                expect((gate?.[0] ?? 0) * x + (gate?.[1] ?? 0) * y).toBeGreaterThan(0);
                expect(way[0]?.x).toBeCloseTo(gate?.[0] ?? NaN, 0);
            }
        }
    );
});

describe('joined', () => {
    it('ends on the line', () => {
        const road = [
            { x: 0, y: 0 },
            { x: 100, y: 0 },
        ];
        expect(
            joined(
                [
                    { x: 40, y: 50 },
                    { x: 40, y: 7 },
                ],
                [road]
            ).at(-1)
        ).toEqual({ x: 40, y: 0 });
    });
});
