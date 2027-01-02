import { describe, expect, it } from 'vitest';

import { cameraAt, fromHash, toHash, toWorld, visibleBounds } from './camera.ts';

const phone = { width: 390, height: 500 };
const farm = { east: 364_429, north: 5_680_777 };

describe('camera', () => {
    it('puts the requested point in the centre of the screen', () => {
        const camera = cameraAt(farm.east, farm.north, 0.4, phone);
        const world = toWorld(farm.east, farm.north);
        expect(world.x * camera.scale + camera.x).toBeCloseTo(195);
        expect(world.y * camera.scale + camera.y).toBeCloseTo(250);
    });

    it('sees as many metres as the scale promises', () => {
        const { west, east, south, north } = visibleBounds(cameraAt(farm.east, farm.north, 0.5, phone), phone);
        expect(east - west).toBeCloseTo(780);
        expect(north - south).toBeCloseTo(1000);
    });

    it('survives the way into the URL and back', () => {
        const camera = cameraAt(farm.east, farm.north, 0.4, phone);
        expect(toHash(camera, phone)).toBe('#364429,5680777,2.50');
        const restored = fromHash('#364429,5680777,2.50', phone);
        expect(restored?.x).toBeCloseTo(camera.x);
        expect(restored?.scale).toBeCloseTo(0.4);
    });

    it.each(['', '#', '#1,2', '#a,b,c', '#364429,5680777,0', '#364429,5680777,2,9', '#364429,,Infinity'])(
        'ignores the broken hash "%s"',
        hash => {
            expect(fromHash(hash, phone)).toBeUndefined();
        }
    );

    it('pulls a far away link back onto the map', () => {
        const camera = fromHash('#0,0,1000', phone);
        expect(camera?.scale).toBe(1 / 160);
    });
});
