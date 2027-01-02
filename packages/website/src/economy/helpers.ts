import { WAGE } from '@urbarium/data';

import { forHarvests, freeDays, HARVESTS, restOf } from './book.ts';
import { minutesBetween, TO_WORK } from './neighbours.ts';

import type { Help } from '../scene/labour.ts';
import type { Book, Harvest, Ledger, Link } from './book.ts';
import type { Position } from '@urbarium/scene';

interface Counted {
    id: string;
    at: Position;
    ledger: Pick<Ledger, 'village' | 'books'>;
}

/** Somebody with days to spare works for somebody without enough hands. */
interface Hire {
    from: Counted;
    to: Counted;
    worker: string;
    employer: string;
    tonnes: number;
    minutes: number;
}

/** Tonnes that somebody can still pay and wants to, or can still earn. */
interface Side {
    village: Counted;
    id: string;
    tonnes: number;
}

const sidesOf = (villages: readonly Counted[], tonnesOf: (book: Book) => number): Side[] =>
    villages.flatMap(village =>
        village.ledger.books.map(book => ({ village, id: book.id, tonnes: Math.max(0, tonnesOf(book)) }))
    );

/** Nobody hires for less than a day. */
const LEAST = WAGE;

/** The nearest first, and nobody pays with grain he needs himself. */
function hiresOf(villages: readonly Counted[], harvest: Harvest): Hire[] {
    const employers = sidesOf(villages, book =>
        book.till === 'ritter' ? 0 : Math.min(-freeDays(book, harvest) * WAGE, restOf(book.grain[harvest]))
    );
    const workers = sidesOf(villages, book => (book.isCottage ? freeDays(book, harvest) * WAGE : 0));
    return villages
        .flatMap(from => villages.map(to => ({ from, to, minutes: from === to ? 0 : minutesBetween(from.at, to.at) })))
        .filter(({ minutes }) => minutes <= TO_WORK)
        .toSorted((a, b) => a.minutes - b.minutes)
        .flatMap(({ from, to, minutes }) =>
            employers
                .filter(({ village }) => village === to)
                .flatMap(employer =>
                    workers
                        .filter(({ village }) => village === from)
                        .flatMap((worker): Hire[] => {
                            const tonnes = Math.min(employer.tonnes, worker.tonnes);
                            if (tonnes < LEAST) return [];
                            employer.tonnes -= tonnes;
                            worker.tonnes -= tonnes;
                            return [{ from, to, minutes, tonnes, worker: worker.id, employer: employer.id }];
                        })
                )
        );
}

const sum = (hires: readonly Hire[]) => hires.reduce((total, { tonnes }) => total + tonnes, 0);

function helpIn(village: Counted, hires: readonly Hire[]): Record<string, Help> {
    const split = (own: readonly Hire[]) => ({
        here: sum(own.filter(({ from, to }) => from === to)),
        abroad: sum(own.filter(({ from, to }) => from !== to)),
    });
    return Object.fromEntries(
        village.ledger.books.map(({ id }) => [
            id,
            {
                paid: split(hires.filter(({ employer }) => employer === id)),
                earned: split(hires.filter(({ worker }) => worker === id)),
            },
        ])
    );
}

function linksIn(village: Counted, all: Record<Harvest, readonly Hire[]>): Link[] {
    const away = Object.values(all)
        .flat()
        .filter(({ from, to }) => from !== to && (from === village || to === village));
    const others = [...new Set(away.map(({ from, to }) => (from === village ? to : from)))];
    return others.flatMap(other =>
        [true, false].flatMap((isOut): Link[] => {
            const isMeant = ({ from, to }: Hire) => (isOut ? from : to) === village && (isOut ? to : from) === other;
            const first = away.find(isMeant);
            if (first === undefined) return [];
            const amount = forHarvests((_, harvest) => sum(all[harvest].filter(isMeant)) / WAGE);
            return [
                {
                    village: other.ledger.village,
                    isOut,
                    good: 'arbeit',
                    what: 'Helfer',
                    amount,
                    minutes: first.minutes,
                },
            ];
        })
    );
}

/**
 * Who has grain to spare but not enough hands takes cottagers who still have days. This comes after the work they need
 * to get enough to eat, so it is read from the finished books (ADR 0052).
 */
export function helpersOf(villages: readonly Counted[]) {
    const all = forHarvests((_, harvest) => hiresOf(villages, harvest));
    return villages.map(village => ({
        id: village.id,
        help: Object.fromEntries(HARVESTS.map(({ id, grains }) => [grains, helpIn(village, all[id])])),
        links: linksIn(village, all),
    }));
}
