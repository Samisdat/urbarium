import { describe, expect, it } from 'vitest';

import { amountOf, signed } from './amounts.ts';

describe('amounts', () => {
    it('names grain, silver and days', () => {
        expect(amountOf('korn', 5.2)).toBe('5,2 t Korn');
        expect(amountOf('geld', 114)).toBe('114 Pfennige');
        expect(amountOf('geld', 720)).toBe('5 Mark');
        expect(amountOf('arbeit', 281.7)).toBe('280 Tage');
    });

    it('writes no minus before nothing', () => {
        expect([signed(-0.04), signed(0.27), signed(-0.56)]).toEqual(['±0', '+0,3', '−0,6']);
    });
});
