import { describe, expect, it } from 'vitest';

import { hashOf, lookFrom } from './address.ts';

const scene = {
    centre: [364_385, 5_680_760] as [number, number],
    bounds: { west: 363_928, east: 364_696, south: 5_680_472, north: 5_681_240 },
};

describe('the address of the oblique view', () => {
    it('is the one of the map and leads back to the same spot', () => {
        const hash = hashOf({ x: 44, y: 17, distance: 300 }, scene.centre, 600);
        expect(hash).toMatch(/^#364429,5680777,0\.\d\d$/);
        const look = lookFrom(hash, scene, 600);
        expect([look.x, look.y]).toEqual([44, 17]);
        expect(look.distance / 300).toBeCloseTo(1, 1);
    });

    it.each(['', '#1,2,3', '#364429,5680777,160', '#a,b,c'])('starts over the village for "%s"', hash => {
        const { x, y, distance } = lookFrom(hash, scene, 600);
        expect(Math.hypot(x, y)).toBeLessThan(60);
        expect(distance).toBeLessThan(500);
    });
});
