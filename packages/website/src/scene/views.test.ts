import { describe, expect, it } from 'vitest';

import { isOnSite, siteNear, searchOf, VIEWS, viewFrom } from './views.ts';

describe('views (ADR 0040)', () => {
    it('survive the way into the address and back', () => {
        for (const { id } of VIEWS) expect(viewFrom(searchOf(id))).toBe(id);
    });

    it('fall back to the map', () => {
        expect(viewFrom('')).toBe('karte');
        expect(viewFrom('?ansicht=satellit')).toBe('karte');
        expect(searchOf('karte')).toBe('');
    });

    it('know where a scene ends', () => {
        const site = {
            id: 'dorf',
            name: 'Dorf',
            centre: [5, 5] as [number, number],
            bounds: { west: 0, east: 10, south: 0, north: 10 },
        };
        expect(isOnSite(site, 5, 5)).toBe(true);
        expect(isOnSite(site, 11, 5)).toBe(false);
    });

    it('finds the village somebody looks at, otherwise the nearest', () => {
        const west = {
            id: 'a',
            name: 'A',
            centre: [5, 5] as [number, number],
            bounds: { west: 0, east: 10, south: 0, north: 10 },
        };
        const east = {
            ...west,
            id: 'b',
            centre: [105, 5] as [number, number],
            bounds: { ...west.bounds, west: 40, east: 110 },
        };
        expect(siteNear([west, east], 41, 5).id).toBe('b');
        expect(siteNear([west, east], 20, 5).id).toBe('a');
        expect(siteNear([west, east], 9000, 5).id).toBe('b');
    });
});
