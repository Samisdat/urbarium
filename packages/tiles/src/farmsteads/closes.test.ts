import { areaOf } from '@urbarium/scene';
import { describe, expect, it } from 'vitest';

import { closesOf, cutUp, share, sideOf } from './closes.ts';

import type { Claim } from './closes.ts';
import type { Position } from '@urbarium/scene';

const level = () => 30;
const hectares = (ring: Position[]) => areaOf(ring) / 10_000;
const sum = (rings: Position[][]) => rings.reduce((total, ring) => total + hectares(ring), 0);
const farm = (x: number, y: number, need: number): Claim => ({ x, y, hectares: need, close: need / 5 });
const land: Position[] = [
    [0, 0],
    [1200, 100],
    [1100, 900],
    [-100, 800],
];

describe('sideOf', () => {
    it('moves the boundary away from whoever needs more', () => {
        const claims = [farm(0, 0, 20), farm(400, 0, 10)];
        const east = Math.max(...sideOf(0, claims).flatMap(ring => ring.map(([x]) => x)));
        expect(east).toBeGreaterThan(220);
        expect(Math.min(...sideOf(1, claims).flatMap(ring => ring.map(([x]) => x)))).toBeCloseTo(east, 1);
    });
});

describe('cutUp', () => {
    it('loses no land and leaves nothing too big', () => {
        const closes = cutUp(land, 2, 1, level);
        expect(sum(closes)).toBeCloseTo(hectares(land), 1);
        expect(Math.max(...closes.map(hectares))).toBeLessThan(2.9);
    });

    it('follows the slope at the edge of the sheet', () => {
        const sheet: Position[] = [
            [0, 0],
            [400, 0],
            [400, 400],
            [0, 400],
        ];
        const [first = []] = cutUp(sheet, 9, 1, level);
        const isSlanted = first.some(([x, y], index) => {
            const [nx, ny] = first[(index + 1) % first.length] ?? [x, y];
            const angle = ((Math.atan2(ny - y, nx - x) * 180) / Math.PI + 360) % 90;
            return Math.abs(angle - 30) < 0.5;
        });
        expect(isSlanted).toBe(true);
    });
});

describe('share', () => {
    const claims = [farm(300, 400, 20), farm(800, 400, 10)];
    const closes = closesOf([land], [], claims, level);

    it('gives everybody what they need, and every close only once', () => {
        const shares = share(closes, claims, ({ ring }) => hectares(ring));
        expect(sum((shares[0] ?? []).map(({ ring }) => ring))).toBeGreaterThan(18);
        expect(sum((shares[1] ?? []).map(({ ring }) => ring))).toBeGreaterThan(9);
        expect(new Set(shares.flat()).size).toBe(shares.flat().length);
    });

    it('leaves out land that cannot be ploughed', () => {
        expect(share(closes, claims, () => 0)).toEqual([[], []]);
    });
});
