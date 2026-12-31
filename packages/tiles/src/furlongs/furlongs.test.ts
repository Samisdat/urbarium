import { areaOf, stripArea, stripsOf } from '@urbarium/scene';
import { describe, expect, it } from 'vitest';

import { deal } from './deal.ts';
import { fencesOf } from './fence.ts';
import { bandsOf, without } from './ground.ts';
import { between, divide, PLOUGH } from './split.ts';

import type { Furlong, Line, Position } from '@urbarium/scene';

const flat = () => ({ angle: 0, steep: 0 });
const field = (length: number, width: number): Position[] => [
    [0, 0],
    [length, 0],
    [length, width],
    [0, width],
];
const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);

describe('dividing a field', () => {
    it('fills it with bundles of strips', () => {
        const bundles = divide(field(500, 400), flat);
        expect(total(bundles.map(({ corners }) => areaOf(corners)))).toBeCloseTo(200_000, -2);
        for (const bundle of bundles) {
            expect(bundle.strips).toBeLessThanOrEqual(PLOUGH.most);
            expect(Math.abs(stripsOf(bundle).width - PLOUGH.strip)).toBeLessThan(3);
        }
    });

    it('leaves a scrap as grass', () => {
        expect(divide(field(60, 60), flat)).toEqual([]);
    });

    it('ploughs along the slope where it is steep', () => {
        const [bundle] = divide(field(220, 200), () => ({ angle: 90, steep: 0.12 }));
        expect(between(bundle?.angle ?? 0, 90)).toBeLessThan(1);
    });

    it('is cut in two by a way', () => {
        const way: Position[] = [
            [250, -10],
            [250, 410],
        ];
        expect(without(field(500, 400), bandsOf(way, 3))).toHaveLength(2);
    });
});

describe('dealing the strips', () => {
    const bundles = divide(field(600, 400), flat);
    const holders = [
        { id: 'gross', rank: 'grosser-bauer' as const },
        { id: 'klein', rank: 'bauer' as const },
    ];
    const owners = deal(bundles, holders, 1);
    const landOf = (id: string) =>
        total(
            bundles.flatMap((bundle, index) =>
                (owners[index] ?? []).map((owner, strip) => (owner === id ? stripArea(bundle, strip) : 0))
            )
        );

    it('gives everybody the share of the rank', () => {
        expect(landOf('gross') / landOf('klein')).toBeGreaterThan(1.8);
        expect(landOf('gross') / landOf('klein')).toBeLessThan(2.2);
    });

    it('comes out the same every time', () => {
        expect(deal(bundles, holders, 1)).toEqual(owners);
    });
});

describe('the fence around standing corn', () => {
    const bounds = { west: -50, east: 500, south: -50, north: 500 };
    const bundle = (id: string, from: number): Furlong => ({
        id,
        field: 'sommerfeld',
        corners: field(200, 100).map(([x, y]): Position => [x + from, y]),
        angle: 0,
        strips: 6,
        states: [],
    });
    const lengthOf = (fences: readonly Line[]) =>
        total(fences.map(({ line: [a = [0, 0], b = a] }) => Math.hypot(b[0] - a[0], b[1] - a[1])));

    it('runs around the whole field, not between two bundles', () => {
        expect(lengthOf(fencesOf([bundle('a', 0), bundle('b', 200)], [], bounds))).toBeCloseTo(1000, -1);
    });

    it('has a gate where a way ends', () => {
        const way: Line = {
            id: 'weg',
            kind: 'weg',
            origin: 'ergaenzt',
            width: 3,
            line: [
                [100, -40],
                [100, 0],
            ],
        };
        expect(lengthOf(fencesOf([bundle('a', 0)], [way], bounds))).toBeLessThan(600);
    });
});
