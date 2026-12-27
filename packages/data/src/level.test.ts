import { describe, expect, it } from 'vitest';

import { levelOf, weakerLevel } from './level.ts';

describe('levelOf (ADR 0019)', () => {
    it.each([
        [100, 'belegt'],
        [90, 'belegt'],
        [85, 'erschlossen'],
        [55, 'erschlossen'],
        [50, 'vermutet'],
        [20, 'vermutet'],
    ])('turns %i percent into %s', (probability, level) => {
        expect(levelOf(probability)).toBe(level);
    });
});

describe('weakerLevel', () => {
    it('returns the weaker level in either order', () => {
        expect(weakerLevel('belegt', 'vermutet')).toBe('vermutet');
        expect(weakerLevel('vermutet', 'belegt')).toBe('vermutet');
        expect(weakerLevel('belegt', 'erschlossen')).toBe('erschlossen');
    });
});
