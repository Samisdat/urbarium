import { HARVESTS, paidDays, sumOf, WAGES } from './book.ts';

import type { Book, Entry, Good, GrainEntry, GrainKind, Harvest } from './book.ts';
import type { Cause } from '@urbarium/data';

/** Where things come from and go to outside of a house: what it makes and uses up itself, and everybody else. */
type End = 'gemacht' | 'verbraucht' | 'andere';

/** Everything that comes into a house or leaves it, in one form for every good (ADR 0054). */
interface Move {
    /** The house, or where it comes from. */
    from: string;
    to: string;
    good: Good;
    what: string;
    cause: Cause;
    /** Tonnes, animals, pence or days. */
    amount: number;
}

const GRAIN: Record<GrainKind, Cause> = {
    ernte: 'taetigkeit',
    saat: 'taetigkeit',
    lieferung: 'pflicht',
    zehnt: 'pflicht',
    abgabe: 'pflicht',
    gewerk: 'tausch',
    lohn: 'tausch',
    zahlung: 'tausch',
    essen: 'verbrauch',
    pferde: 'verbrauch',
    schwund: 'verbrauch',
};
const causeOfGrain = ({ kind, name }: GrainEntry): Cause => (name === WAGES ? 'tausch' : GRAIN[kind]);

/** All of a year, from the four accounts of a house. */
export function movesOf(book: Book, harvest: Harvest): Move[] {
    const causeOf = ({ name, cause }: Entry): Cause => {
        if (cause === undefined) throw new Error(`${book.id}: „${name}“ sagt nicht, warum es kommt oder geht`);
        return cause;
    };
    const isShared = (cause: Cause) => cause === 'pflicht' || cause === 'tausch';
    const coming = (good: Good, what: string, cause: Cause, amount: number): Move => {
        const from: End = isShared(cause) ? 'andere' : 'gemacht';
        return { from, to: book.id, good, what, cause, amount };
    };
    const going = (good: Good, what: string, cause: Cause, amount: number): Move => {
        const to: End = isShared(cause) ? 'andere' : 'verbraucht';
        return { from: book.id, to, good, what, cause, amount };
    };
    const grain = book.grain[harvest];
    const { all, service, hired, days } = book.work;
    return [
        ...grain.in.map(entry => coming('korn', entry.name, causeOfGrain(entry), entry.amount)),
        ...grain.out.map(entry => going('korn', entry.name, causeOfGrain(entry), entry.amount)),
        ...(['herd', 'money'] as const).flatMap(account => {
            const good = account === 'herd' ? 'vieh' : 'geld';
            return [
                ...book[account].in.map(entry => coming(good, entry.name, causeOf(entry), entry.amount)),
                ...book[account].out.map(entry => going(good, entry.name, causeOf(entry), entry.amount)),
            ];
        }),
        coming('arbeit', 'eigene Hände', 'taetigkeit', all),
        coming('arbeit', 'Dienste der Hufen', 'pflicht', service),
        coming('arbeit', 'Tagelöhner', 'tausch', hired[harvest]),
        ...days.map(entry => going('arbeit', entry.name, causeOf(entry), entry.amount)),
        going('arbeit', 'Lohnarbeit', 'tausch', paidDays(book, harvest)),
    ].filter(({ amount }) => amount > 0);
}

/** What comes in less what goes out: how much the store of a house grows in a year. Below zero something is missing. */
export const growthOf = (house: string, moves: readonly Move[], good: Good): number =>
    sumOf(
        moves
            .filter(move => move.good === good && (move.from === house || move.to === house))
            .map(({ what, amount, to }) => ({ name: what, amount: to === house ? amount : -amount }))
    );

/**
 * What the villages get from others and do not give to each other, by good and harvest. Whatever one house gives to
 * another cancels out, so the rest has to come from somewhere outside of the model. Below zero it goes there.
 */
export const fromOutside = (books: readonly Book[], good: Good): Record<Harvest, number> => {
    const sums = HARVESTS.map(({ id }) => {
        const shared = books
            .flatMap(book => movesOf(book, id))
            .filter(move => move.good === good && (move.from === 'andere' || move.to === 'andere'));
        return [
            id,
            sumOf(
                shared.map(({ what, amount, from }) => ({ name: what, amount: from === 'andere' ? amount : -amount }))
            ),
        ] as const;
    });
    return Object.fromEntries(sums) as Record<Harvest, number>;
};
