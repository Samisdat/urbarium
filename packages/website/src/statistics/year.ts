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

const ALL_YEAR = [[1, 12]] as const;

/** When the work of a year is done. Only a few of these months have a source (ADR 0043 and 0053). */
export const TASKS: readonly Task[] = [
    {
        name: 'Pflügen',
        work: 'pfluegen',
        spans: [
            [3, 4],
            [6, 7],
            [9, 10],
        ],
    },
    {
        name: 'Säen',
        work: 'saeen',
        spans: [
            [3, 4],
            [9, 10],
        ],
    },
    { name: 'Jäten', work: 'jaeten', spans: [[5, 6]] },
    { name: 'Heuen', work: 'heuen', spans: [[6, 7]] },
    { name: 'Ernten', work: 'ernten', spans: [[7, 9]] },
    { name: 'Dreschen', work: 'dreschen', spans: [[10, 3]] },
    { name: 'Mahlen', work: 'mahlen', spans: ALL_YEAR },
    { name: 'Backen', work: 'backen', spans: ALL_YEAR },
    { name: 'Mälzen', work: 'maelzen', spans: [[10, 4]] },
    { name: 'Melken', work: 'melken', spans: [[4, 9]] },
    { name: 'Schafe scheren', work: 'scheren', spans: [[6, 6]] },
    { name: 'Schweine mästen', work: 'eichelmast', spans: [[10, 11]], isAttested: true },
    { name: 'Schlachten', work: 'schlachten', spans: [[11, 12]] },
    { name: 'Honig ernten', work: 'honig', spans: [[9, 10]], isAttested: true },
    { name: 'Holz schlagen', work: 'holz', spans: [[11, 3]] },
    { name: 'Köhlern', work: 'koehlern', spans: [[4, 10]] },
    { name: 'Spinnen', work: 'spinnen', spans: ALL_YEAR },
    { name: 'Weben', work: 'weben', spans: [[10, 3]] },
];

const isWithin = (month: number, [first, last]: readonly [number, number]) =>
    first <= last ? month >= first && month <= last : month >= first || month <= last;

/** Months count from 1 to 12. */
export const isDueIn = ({ spans }: Task, month: number) => spans.some(span => isWithin(month, span));
export const isAlways = ({ spans }: Task) => spans === ALL_YEAR;

/** „März bis April, September bis Oktober“ */
export const monthsOf = (task: Task): string =>
    isAlways(task)
        ? 'das ganze Jahr'
        : task.spans
              .map(([first, last]) =>
                  first === last ? MONTHS[first - 1] : `${MONTHS[first - 1]} bis ${MONTHS[last - 1]}`
              )
              .join(', ');
