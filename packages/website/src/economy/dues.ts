import { rentOf, serviceOf } from './estate.ts';

import type { Book, Harvest, Node, NodeId, Stream } from './book.ts';
import type { Outline } from './ledger.ts';

const always = (amount: number): Record<Harvest, number> => ({ schlecht: amount, mittel: amount, gut: amount });

interface Dues {
    books: readonly Book[];
    landlords: Outline['landlords'];
    estate: Outline['estate'];
}

/** Rent and days of some houses for one lord. */
const owed = (books: readonly Book[], to: NodeId, isOpen: boolean): Stream[] => [
    { from: 'dorf', to, good: 'geld', what: 'Zins', cause: 'pflicht', amount: always(rentOf(books)), isOpen },
    {
        from: 'dorf',
        to,
        good: 'arbeit',
        what: 'Dienste für den Grundherrn',
        cause: 'pflicht',
        amount: always(serviceOf(books)),
        isOpen,
    },
];

/** The box for a lord nobody knows. It is the only one as long as no lord is known. */
export const unknownLord = (landlords: Outline['landlords']): NodeId =>
    Object.keys(landlords).length === 0 ? 'grundherr' : 'weitere';

/** What the houses of a village owe for their land. A manor takes it all and passes the rent on. */
export function duesOf({ books, landlords, estate }: Dues): Stream[] {
    const village = books.filter(({ till }) => till === 'dorf');
    if (estate === undefined) {
        const isKnown = ({ id }: Book) => landlords[id] !== undefined;
        const unknown = village.filter(book => !isKnown(book));
        return [...owed(village.filter(isKnown), 'grundherr', false), ...owed(unknown, unknownLord(landlords), true)];
    }
    const { rent, service } = estate;
    const manor = books.find(({ till }) => till === 'hof')?.rent ?? 0;
    return [
        ...owed(village, 'hof', false),
        {
            from: 'hoefe',
            to: 'hof',
            good: 'geld',
            what: 'Zins aus dem Umland',
            cause: 'pflicht',
            amount: always(rent.pence),
        },
        {
            from: 'hoefe',
            to: 'hof',
            good: 'arbeit',
            what: 'Pflügen und Mähen',
            cause: 'pflicht',
            amount: always(service.around),
        },
        {
            ...{ from: 'hof', to: 'zehntherr', good: 'geld', what: 'Zins an das Stift', cause: 'pflicht' },
            amount: always(rentOf(village) + rent.pence + manor),
        },
    ];
}

/** The lords of the land: those somebody knows in one box, all others in the next. */
export function lordsOf(landlords: Outline['landlords']): Node[] {
    const names = [...new Set(Object.values(landlords))];
    if (names.length === 0) return [{ id: 'grundherr', name: 'Grundherr', note: 'offen', isOpen: true }];
    return [
        { id: 'grundherr', name: names.join(', '), note: 'Grundherr', isOpen: false },
        { id: 'weitere', name: 'Andere Grundherren', note: 'offen', isOpen: true },
    ];
}
