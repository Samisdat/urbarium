import { describe, expect, it } from 'vitest';

import { matches } from './search.ts';

describe('search', () => {
    it.each([
        ['', 'Düssel'],
        ['dussel', 'Düssel'],
        ['Duessel', 'Düssel'],
        ['düs', 'Hof zu Düssel'],
        ['horst hein', 'Heinrich von der Horst'],
        ['caecilia', 'Cäcilia von Stammheim'],
    ])('„%s“ finds %s', (query, name) => {
        expect(matches(query, [name])).toBe(true);
    });

    it('finds other spellings', () => {
        expect(matches('zobbo', ['Albert Sobbe von Heltorf', 'Zobbo'])).toBe(true);
    });

    it('wants every word', () => {
        expect(matches('heinrich eller', ['Heinrich von der Horst'])).toBe(false);
        expect(matches('orst', ['Heinrich von der Horst'])).toBe(false);
    });
});
