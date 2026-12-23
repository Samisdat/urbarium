import { describe, expect, it } from 'vitest';

import { existenceLevel, weakerLevel } from './level.ts';

const at = (year: number, extra = {}) => ({ year, verified: true, stillStanding: false, ...extra });

describe('existenceLevel (ADR 0008)', () => {
    it.each([1250, 1300, 1350])('is belegt for a source from %i', year => {
        expect(existenceLevel([at(year)])).toBe('belegt');
    });

    it.each([1249, 1351])('is only erschlossen for a single source from %i', year => {
        expect(existenceLevel([at(year)])).toBe('erschlossen');
    });

    it('is belegt when sources bracket the window', () => {
        expect(existenceLevel([at(1220), at(1400)])).toBe('belegt');
    });

    it('stays erschlossen when all sources lie on one side', () => {
        expect(existenceLevel([at(1065), at(1182)])).toBe('erschlossen');
        expect(existenceLevel([at(1400), at(1500)])).toBe('erschlossen');
    });

    it('is belegt for an older building that still stands', () => {
        expect(existenceLevel([at(1100, { stillStanding: true })])).toBe('belegt');
    });

    it('does not anchor a building that is too young', () => {
        expect(existenceLevel([at(1500, { stillStanding: true })])).toBe('erschlossen');
    });

    it('ignores unverified mentions', () => {
        expect(existenceLevel([at(1300, { verified: false })])).toBe('vermutet');
        expect(existenceLevel([at(1220), at(1400, { verified: false })])).toBe('erschlossen');
    });

    it('is vermutet without any mention', () => {
        expect(existenceLevel([])).toBe('vermutet');
    });
});

describe('weakerLevel', () => {
    it('returns the weaker level in either order', () => {
        expect(weakerLevel('belegt', 'vermutet')).toBe('vermutet');
        expect(weakerLevel('vermutet', 'belegt')).toBe('vermutet');
        expect(weakerLevel('belegt', 'erschlossen')).toBe('erschlossen');
    });
});
