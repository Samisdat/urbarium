import { ACTIVITIES, ANIMALS, CHEESE, FIREWOOD } from '@urbarium/data/economy';

import { sumOf } from './book.ts';

import type { Book } from './book.ts';

/** Goods beside the four accounts, in kilograms a year (ADR 0054). */
export interface Store {
    id: 'fleisch' | 'kaese' | 'butter' | 'wolle' | 'flachs' | 'heu' | 'holz';
    name: string;
    /** What the house gets from its own animals, or nothing if the land has to give as much as it needs. */
    made?: number;
    /** What it needs, or nothing if nobody has counted it yet. */
    used?: number;
    /** What of it goes to others for money. */
    sold?: number;
    /** Hectares of meadow, coppice or garden behind it. */
    hectares?: number;
}

const KINDS = ['pferd', 'rind', 'schwein', 'schaf'] as const;

/** Whoever has a smithy needs charcoal for it, one kiln a year (ADR 0047). */
const charcoalOf = ({ craft }: Book) => (craft === 'Schmiede' ? ACTIVITIES.koehlern.recipe.in.holz : 0);

const daysAt = ({ work }: Book, wanted: string) =>
    sumOf(work.days.flatMap(({ parts = [] }) => parts).filter(({ activity }) => activity === wanted));

/** The accounts name the pence, the price says how many kilograms that is. */
const cheeseSold = ({ money }: Book) => sumOf(money.in.filter(({ sells }) => sells === 'kaese')) / CHEESE;

/** Meat, milk, wool, hay and wood of one house. */
export function storesOf(book: Book): Store[] {
    const { animals, herd, house } = book;
    const meat = sumOf(
        herd.out
            .filter(({ cause }) => cause === 'verbrauch')
            .map(({ name, amount, animal }) => {
                const entry = animal === undefined ? undefined : ANIMALS[animal];
                if (entry === undefined || !('meat' in entry))
                    throw new Error(`${book.id}: „${name}“ gibt kein Fleisch`);
                return { name, amount: amount * entry.meat };
            })
    );
    const cows = animals.rind * ANIMALS.rind.milking;
    const hay = KINDS.reduce((sum, kind) => {
        const entry = ANIMALS[kind];
        return sum + ('winter' in entry ? animals[kind] * entry.winter.heu : 0);
    }, 0);
    const wood = FIREWOOD[house as keyof typeof FIREWOOD] * 1000 + charcoalOf(book);
    const weaving = daysAt(book, 'weben');
    const flax = weaving * ACTIVITIES.weben.recipe.in.flachs;
    return [
        { id: 'fleisch', name: 'Fleisch', made: meat },
        { id: 'kaese', name: 'Käse', made: cows * ANIMALS.rind.gives.kaese, sold: cheeseSold(book) },
        { id: 'butter', name: 'Butter', made: cows * ANIMALS.rind.gives.butter },
        {
            id: 'wolle',
            name: 'Wolle',
            made: animals.schaf * ANIMALS.schaf.gives.wolle,
            used: weaving * ACTIVITIES.weben.recipe.in.wolle,
        },
        { id: 'flachs', name: 'Flachs', used: flax, hectares: flax / ACTIVITIES.flachs.recipe.out.flachs },
        { id: 'heu', name: 'Heu', used: hay, hectares: hay / ACTIVITIES.heuen.recipe.out.heu },
        { id: 'holz', name: 'Holz', used: wood, hectares: wood / ACTIVITIES.holz.recipe.out.holz },
    ];
}

/** The stores of many houses together. */
export function storesIn(books: readonly Book[]): Store[] {
    const all = books.flatMap(storesOf);
    const total = (of: readonly Store[], key: 'made' | 'used' | 'sold' | 'hectares') => {
        const known = of.flatMap(store => store[key] ?? []);
        return known.length === 0 ? {} : { [key]: known.reduce((sum, value) => sum + value, 0) };
    };
    return [...new Set(all.map(({ id }) => id))].map((id): Store => {
        const same = all.filter(store => store.id === id);
        return {
            ...{ id, name: same[0]?.name ?? id },
            ...total(same, 'made'),
            ...total(same, 'used'),
            ...total(same, 'sold'),
            ...total(same, 'hectares'),
        };
    });
}
