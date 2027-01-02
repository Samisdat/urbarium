import { LONGER, WEEKS, WORKDAYS } from '@urbarium/data/economy';

import { sumOf } from './book.ts';

import type { Book } from './book.ts';
import type { ActivityId } from '@urbarium/data/economy';

/** The two times of the year when work cannot wait for anybody (ADR 0054). */
export const PEAKS = [
    { id: 'heuernte', name: 'Heuernte', weeks: WEEKS.heuernte, work: ['heuen'] },
    { id: 'ernte', name: 'Kornernte', weeks: WEEKS.ernte, work: ['ernten', 'einfahren'] },
] as const satisfies readonly { id: string; name: string; weeks: number; work: ActivityId[] }[];
export type Peak = (typeof PEAKS)[number];

/** Nobody works on Sundays. */
const DAYS_A_WEEK = 6;
const DAILY = new Set<ActivityId>(['kochen', 'putzen', 'wasser', 'kinder', 'garten']);

/**
 * The part of a year's days that falls into these weeks. What a house does every day goes on. Other work with a season of
 * its own, like the ploughing of the fallow in June and July, is done before or after, and so is what can wait until
 * winter.
 */
function shareOf(activity: ActivityId, { weeks, work }: Peak): number {
    if ((work as readonly ActivityId[]).includes(activity)) return 1;
    return DAILY.has(activity) ? (weeks * DAYS_A_WEEK) / WORKDAYS : 0;
}

/** Days of ten hours that the house itself needs in these weeks, and those its own hands have. Nobody is hired yet. */
export function loadOf(book: Book, peak: Peak, longer: number = LONGER): { needed: number; hands: number } {
    const always = (peak.weeks * DAYS_A_WEEK) / WORKDAYS;
    const needed = sumOf(
        book.work.days.flatMap(({ name, amount, parts }) =>
            parts === undefined
                ? [{ name, amount: amount * always }]
                : parts.map(part => ({ name: part.name, amount: part.amount * shareOf(part.activity, peak) }))
        )
    );
    return { needed, hands: (book.work.all + book.work.service) * always * longer };
}

/** What the houses that lack hands need, and what the cottagers have left for them. */
export function peakIn(books: readonly Book[], peak: Peak, longer?: number): { lacking: number; spare: number } {
    const rests = books.map(book => {
        const { needed, hands } = loadOf(book, peak, longer);
        return { isCottage: book.isCottage, rest: hands - needed };
    });
    const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
    return {
        lacking: -sum(rests.map(({ rest }) => Math.min(0, rest))),
        spare: sum(rests.filter(({ isCottage }) => isCottage).map(({ rest }) => Math.max(0, rest))),
    };
}
