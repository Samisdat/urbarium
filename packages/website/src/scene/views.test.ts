import { describe, expect, it } from 'vitest';

import { isOnSite, searchOf, VIEWS, viewFrom } from './views.ts';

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
});
