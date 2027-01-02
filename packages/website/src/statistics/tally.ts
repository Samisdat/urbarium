import { sumOf } from '../economy/book.ts';
import { storesIn } from '../economy/stores.ts';
import { workOf } from './work.ts';

import type { Book, Ledger } from '../economy/book.ts';
import type { Census, Soul } from './census.ts';
import type { Done } from './work.ts';

/** A village with its accounts, and its people if somebody has rolled them. */
export interface Counted {
    id: string;
    ledger: Ledger;
    census?: Census;
}

/** Everything that is counted, for one village or for many. */
export interface Tally {
    people: number;
    houses: readonly Book[];
    souls: readonly Soul[];
    /** Tonnes that grow in a middling year. */
    grain: number;
    /** Tonnes of firewood and wood for charcoal. */
    wood: number;
    herd: Herd;
    work: readonly Done[];
    things?: Census['things'];
    /** Not every village has rolled its people yet. */
    isPartly: boolean;
}

const KINDS = ['pferd', 'rind', 'schwein', 'schaf'] as const;
type Herd = Book['animals'];

export function tallyOf(villages: readonly Counted[]): Tally {
    const houses = villages.flatMap(({ ledger }) => ledger.books);
    const censuses = villages.flatMap(({ census }) => census ?? []);
    const total = (amount: (book: Book) => number) => houses.reduce((sum, book) => sum + amount(book), 0);
    const herd = (kind: (typeof KINDS)[number]) => total(({ animals }) => animals[kind]);
    const drawn = (kind: keyof Census['things']) => censuses.reduce((sum, { things }) => sum + things[kind], 0);
    return {
        houses,
        people: total(book => book.people),
        souls: censuses.flatMap(({ souls }) => souls),
        grain: total(({ grain }) => sumOf(grain.mittel.in.filter(({ kind }) => kind === 'ernte'))),
        wood: (storesIn(houses).find(({ id }) => id === 'holz')?.used ?? 0) / 1000,
        herd: { pferd: herd('pferd'), rind: herd('rind'), schwein: herd('schwein'), schaf: herd('schaf') },
        work: workOf(houses),
        ...(censuses.length > 0 && {
            things: {
                huhn: drawn('huhn'),
                gans: drawn('gans'),
                bienenstand: drawn('bienenstand'),
                obstbaum: drawn('obstbaum'),
                garten: drawn('garten'),
            },
        }),
        isPartly: censuses.length < villages.length,
    };
}

export interface Group {
    name: string;
    /** The kind of house, if the group is one. */
    house?: string;
    souls: readonly Soul[];
    /** People of whom only the number is known. */
    unknown: number;
}

const AGES = [
    { name: 'unter 7', below: 7 },
    { name: '7 bis 13', below: 14 },
    { name: '14 bis 24', below: 25 },
    { name: '25 bis 44', below: 45 },
    { name: 'ab 45', below: Infinity },
] as const;
const ageGroup = ({ age }: Soul) => AGES.find(({ below }) => age < below)?.name ?? 'ab 45';

export const ORDERS = [
    { id: 'haus', name: 'Haus' },
    { id: 'alter', name: 'Alter' },
    { id: 'arbeit', name: 'Beruf' },
    { id: 'geschlecht', name: 'Geschlecht' },
] as const;
export type Order = (typeof ORDERS)[number]['id'];

const KEYS: Record<Exclude<Order, 'haus'>, (soul: Soul) => string> = {
    alter: ageGroup,
    arbeit: ({ work }) => work,
    geschlecht: ({ sex }) => (sex === 'mann' ? 'männlich' : 'weiblich'),
};

/** Lines everybody up. Whoever is not rolled yet stands at the end and is not left out. */
export function lineUp({ souls, houses, people }: Tally, order: Order): Group[] {
    if (order === 'haus') {
        return houses.map(({ id, name, house, people: size }) => {
            const own = souls.filter(soul => soul.house === id);
            return { name, house, souls: own, unknown: size - own.length };
        });
    }
    const key = KEYS[order];
    const groups = [...new Set(souls.map(key))].map((name): Group => ({
        name,
        souls: souls.filter(soul => key(soul) === name),
        unknown: 0,
    }));
    const byAge = (name: string) => AGES.findIndex(age => age.name === name);
    const sorted = groups.toSorted((a, b) =>
        order === 'alter' ? byAge(a.name) - byAge(b.name) : b.souls.length - a.souls.length
    );
    const unknown = people - souls.length;
    return unknown > 0 ? [...sorted, { name: 'noch nicht ausgewürfelt', souls: [], unknown }] : sorted;
}
