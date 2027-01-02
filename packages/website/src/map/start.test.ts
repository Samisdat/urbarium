import { describe, expect, it } from 'vitest';

import { cameraAt, middleOf } from './camera.ts';
import { startOn } from './start.ts';

const size = { width: 400, height: 600 };
const site = {
    id: 'dorf',
    name: 'Dorf',
    centre: [364_385, 5_680_760] as [number, number],
    bounds: { west: 363_928, east: 364_696, south: 5_680_472, north: 5_681_240 },
};

describe('startOn', () => {
    it('goes to the nearest of several villages', () => {
        const other = { ...site, id: 'anderes', centre: [362_385, 5_678_897] as [number, number] };
        const start = startOn([site, { ...other, bounds: { west: 1, east: 2, south: 1, north: 2 } }])(
            cameraAt(362_000, 5_678_000, 1, size),
            size
        );
        expect(middleOf(start, size).east).toBeCloseTo(362_385);
    });

    it('stays where the map was, if it shows the village closely', () => {
        const camera = cameraAt(364_500, 5_680_800, 1, size);
        expect(startOn([site])(camera, size)).toBe(camera);
    });

    it.each([
        ['from far away', cameraAt(364_385, 5_680_760, 0.01, size)],
        ['from another place', cameraAt(351_000, 5_660_000, 1, size)],
    ])('goes to the village %s', (_, camera) => {
        const start = startOn([site])(camera, size);
        expect(middleOf(start, size).east).toBeCloseTo(364_385);
        expect(middleOf(start, size).north).toBeCloseTo(5_680_760);
        expect(start.scale).toBeGreaterThan(1);
    });
});
