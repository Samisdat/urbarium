import { z } from 'zod';

const MONTHS = [
    'Januar',
    'Februar',
    'März',
    'April',
    'Mai',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Dezember',
] as const;
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'] as const;

interface MonthDay {
    day: number;
    /** 1 to 12. */
    month: number;
}

/** A day of the year as people write it, for example "29. Mai". */
export const daySchema = z.string().transform((value, context): MonthDay => {
    const [, day, name] = /^(\d{1,2})\. (\p{L}+)$/u.exec(value) ?? [];
    const month = MONTHS.findIndex(candidate => candidate === name) + 1;
    if (month > 0 && Number(day) >= 1 && Number(day) <= (LENGTHS[month - 1] ?? 0)) return { day: Number(day), month };
    context.addIssue({ code: 'custom', message: 'ein Tag wie „29. Mai“ ist nötig' });
    return z.NEVER;
});

export const dayText = ({ day, month }: MonthDay): string => `${day}. ${MONTHS[month - 1]}`;

/** Days since a fixed start in the Julian calendar, which was in use until 1582. Day 0 is a Monday. */
function julianDay(year: number, { day, month }: MonthDay): number {
    const shift = month <= 2 ? 1 : 0;
    const years = year + 4800 - shift;
    const months = month + 12 * shift - 3;
    return day + Math.floor((153 * months + 2) / 5) + 365 * years + Math.floor(years / 4) - 32_083;
}

/** Easter in the Julian calendar, after Meeus. */
export function easterOf(year: number): MonthDay {
    const moon = (19 * (year % 19) + 15) % 30;
    const sunday = (2 * (year % 4) + 4 * (year % 7) - moon + 34) % 7;
    const days = moon + sunday + 114;
    return { day: (days % 31) + 1, month: Math.floor(days / 31) };
}

/** Where a day fell in one year of the Julian calendar. Before Easter the distance is negative. */
export function placeInYear(day: MonthDay, year: number): { weekday: string; afterEaster: number } {
    const count = julianDay(year, day);
    return { weekday: WEEKDAYS[count % 7] ?? '', afterEaster: count - julianDay(year, easterOf(year)) };
}
