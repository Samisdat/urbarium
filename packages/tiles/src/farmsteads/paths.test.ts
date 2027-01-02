import { describe, expect, it } from 'vitest';

import { connect } from './paths.ts';

import type { Ground } from './paths.ts';

const area = { west: 0, east: 1000, south: 0, north: 1000 };
const flat: Ground = { heightAt: () => 0, isWet: () => false, isField: () => false, isBrook: () => false };
const road = [
    { x: 0, y: 100 },
    { x: 1000, y: 100 },
];

describe('connect', () => {
    it('lets the second farm use the path of the first', () => {
        const { paths, lost } = connect(
            [
                { x: 500, y: 900, reach: 20 },
                { x: 500, y: 500, reach: 20 },
            ],
            [road],
            area,
            flat
        );
        expect(lost).toEqual([]);
        expect(paths.map(({ farm }) => farm)).toEqual([1, 0]);
        expect(paths[1]?.points.at(-1)?.y).toBeGreaterThan(450);
    });

    it('walks around a hill and fords a brook only once', () => {
        const hill = {
            ...flat,
            heightAt: ({ x, y }: { x: number; y: number }) => Math.max(0, 80 - Math.hypot(x - 500, y - 450) / 3),
        };
        const around = connect([{ x: 500, y: 800, reach: 20 }], [road], area, hill).paths[0]?.points ?? [];
        expect(Math.min(...around.map(({ x, y }) => Math.hypot(x - 500, y - 450)))).toBeGreaterThan(120);

        const isBrook = ({ y }: { y: number }) => y > 300 && y < 310;
        const wading =
            connect([{ x: 500, y: 600, reach: 20 }], [road], area, { ...flat, isBrook }).paths[0]?.points ?? [];
        const sides = wading.map(({ y }) => y > 305);
        expect(sides.filter((side, index) => index > 0 && side !== sides[index - 1])).toHaveLength(1);
    });

    it('leads around the yard of a neighbour and never through it', () => {
        const neighbour = { x: 500, y: 500, reach: 30 };
        const { paths } = connect([neighbour, { x: 500, y: 700, reach: 20 }], [road], area, flat);
        const second = paths.find(({ farm }) => farm === 1)?.points ?? [];
        expect(second.length).toBeGreaterThan(2);
        expect(Math.min(...second.map(({ x, y }) => Math.hypot(x - 500, y - 500)))).toBeGreaterThan(20);
    });

    it('says which farm finds no way', () => {
        expect(connect([{ x: 500, y: 500, reach: 20 }], [], area, flat)).toEqual({ paths: [], lost: [0] });
    });
});
