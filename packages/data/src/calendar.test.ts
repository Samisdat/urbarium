import { describe, expect, it } from 'vitest';

import { daySchema, dayText, easterOf, placeInYear } from './calendar.ts';

describe('days of the year', () => {
    it('are read and written like people write them', () => {
        expect(daySchema.parse('29. Mai')).toEqual({ day: 29, month: 5 });
        expect(dayText({ day: 4, month: 8 })).toBe('4. August');
    });

    it.each(['29.05.', '31. April', '0. Mai', '3. Maien', ''])('refuse „%s“', value => {
        expect(() => daySchema.parse(value)).toThrow('ein Tag wie');
    });
});

describe('the Julian calendar', () => {
    it('knows Easter', () => {
        expect(dayText(easterOf(1300))).toBe('10. April');
        expect(dayText(easterOf(1303))).toBe('7. April');
    });

    it('knows weekdays that history books give', () => {
        // The battle of Worringen, and the death of Boniface VIII.
        expect(placeInYear({ day: 5, month: 6 }, 1288).weekday).toBe('Samstag');
        expect(placeInYear({ day: 11, month: 10 }, 1303).weekday).toBe('Freitag');
    });

    it('counts from Easter, backwards too', () => {
        expect(placeInYear({ day: 29, month: 5 }, 1303)).toEqual({ weekday: 'Mittwoch', afterEaster: 52 });
        expect(placeInYear({ day: 6, month: 1 }, 1303).afterEaster).toBe(-91);
    });
});
