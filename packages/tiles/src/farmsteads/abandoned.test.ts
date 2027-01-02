import { describe, expect, it } from 'vitest';

import { drawn, likeness, resettle } from './abandoned.ts';

const grid = Array.from({ length: 2500 }, (_, index) => ({ x: (index % 50) * 40, y: Math.floor(index / 50) * 40 }));
const houses = [
    { id: 'a', rank: 'grosser-bauer', x: 200, y: 200 },
    { id: 'b', rank: 'bauer', x: 600, y: 200 },
    { id: 'c', rank: 'bauer', x: 1000, y: 200 },
    { id: 'd', rank: 'koetter', x: 300, y: 300 },
    { id: 'e', rank: 'koetter', x: 700, y: 300 },
];

describe('likeness', () => {
    it('prefers ground where farms stand more often than chance', () => {
        const farms = grid.filter(({ x, y }) => x < 400 && y % 200 === 0);
        const weigh = likeness(farms, grid, [{ at: ({ x }) => x, bounds: [400, 1000] }]);
        expect(weigh({ x: 100, y: 0 })).toBeGreaterThan(0);
        expect(weigh({ x: 1500, y: 0 })).toBeLessThan(weigh({ x: 100, y: 0 }));
        expect(weigh({ x: 1500, y: 0 })).toBeGreaterThan(-Infinity);
    });
});

describe('resettle', () => {
    const leaving = drawn(houses, { 'grosser-bauer': 0, bauer: 1, koetter: 1 }, 1);

    it('draws as many of each rank as asked, the same ones every time', () => {
        expect(leaving.map(({ rank }) => rank)).toEqual(['bauer', 'koetter']);
        expect(drawn(houses.toReversed(), { 'grosser-bauer': 0, bauer: 1, koetter: 1 }, 1)).toEqual(leaving);
    });

    it('moves only them, and keeps a cottager near work', () => {
        const after = resettle(houses, leaving, grid, () => 0, 1);
        const moved = after.filter(({ x, y }) => !houses.some(house => house.x === x && house.y === y));
        expect(moved.map(({ id }) => id).toSorted((a, b) => a.localeCompare(b))).toEqual(
            leaving.map(({ id }) => id).toSorted((a, b) => a.localeCompare(b))
        );
        const cottager = moved.find(({ rank }) => rank === 'koetter');
        const ways = after
            .filter(({ rank }) => rank !== 'koetter')
            .map(({ x, y }) => Math.hypot(x - (cottager?.x ?? NaN), y - (cottager?.y ?? NaN)));
        expect(Math.min(...ways)).toBeLessThanOrEqual(600);
        expect(Math.min(...ways)).toBeGreaterThanOrEqual(60);
    });

    it('says when there is no room', () => {
        expect(() => resettle(houses, leaving, [], () => 0, 1)).toThrow('no place');
    });
});
