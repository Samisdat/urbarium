import { ACTIVITIES } from '@urbarium/data/economy';

import type { ActivityId } from '@urbarium/data/economy';
import type { Work } from '@urbarium/tiles/embroidery';

export const MONTHS = [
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

interface Task {
    name: string;
    work: Work;
    /** First and last month, from 1 to 12. A span may run over the turn of the year. */
    spans: readonly (readonly [first: number, last: number])[];
    /** The almanac says when, with a source. Everything else is assumed. */
    isAttested?: boolean;
}

/** How the calendar draws each kind of work. */
const PICTURES: Partial<Record<ActivityId, Work>> = {
    pfluegen: 'pfluegen',
    saeen: 'saeen',
    jaeten: 'jaeten',
    heuen: 'heuen',
    ernten: 'ernten',
    dreschen: 'dreschen',
    mahlen: 'mahlen',
    kochen: 'backen',
    brauen: 'maelzen',
    melken: 'melken',
    scheren: 'scheren',
    mast: 'eichelmast',
    schlachten: 'schlachten',
    honig: 'honig',
    holz: 'holz',
    koehlern: 'koehlern',
    spinnen: 'spinnen',
    weben: 'weben',
};

/** When the work of a year is done, from data/activities.json. Only a few of these months have a source (ADR 0043 and 0053). */
export const TASKS: readonly Task[] = Object.entries(ACTIVITIES).flatMap(([id, activity]): Task[] => {
    if (!('season' in activity)) return [];
    const work = PICTURES[id as ActivityId];
    if (work === undefined) throw new Error(`„${activity.name}“ hat im Kalender kein Bild`);
    const { months, why } = activity.season;
    return [
        {
            name: 'short' in activity ? activity.short : activity.name,
            work,
            spans: months.map(([first = 1, last = 12]) => [first, last] as const),
            ...(why.basis === 'regel' && { isAttested: true }),
        },
    ];
});

const isWithin = (month: number, [first, last]: readonly [number, number]) =>
    first <= last ? month >= first && month <= last : month >= first || month <= last;

/** Months count from 1 to 12. */
export const isDueIn = ({ spans }: Task, month: number) => spans.some(span => isWithin(month, span));
export const isAlways = ({ spans }: Task) => spans.some(([first, last]) => first === 1 && last === 12);

/** „März bis April, September bis Oktober“ */
export const monthsOf = (task: Task): string =>
    isAlways(task)
        ? 'das ganze Jahr'
        : task.spans
              .map(([first, last]) =>
                  first === last ? MONTHS[first - 1] : `${MONTHS[first - 1]} bis ${MONTHS[last - 1]}`
              )
              .join(', ');
