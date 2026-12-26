import type { Selection } from './InfoCard.tsx';
import type { Family, Person, Place, Source } from '@urbarium/data';

export type Spot = Pick<Place, 'name' | 'east' | 'north'>;

/** Everything one card needs to name another one and to open it. */
export interface Directory {
    people: readonly Person[];
    families: readonly Family[];
    /** All places, also those the map does not show yet. */
    spots: Record<string, Spot>;
    /** Ids of the places one can open. */
    shown: ReadonlySet<string>;
    sources: Record<string, Source>;
    open: (selection: Selection) => void;
}

const kilometres = new Intl.NumberFormat('de', { maximumFractionDigits: 0 });

/** As the crow flies. Undefined below one kilometre, where the points on the map are too rough. */
export function distance(a: Spot | undefined, b: Spot | undefined): string | undefined {
    if (a === undefined || b === undefined) return undefined;
    const far = Math.hypot(a.east - b.east, a.north - b.north) / 1000;
    return far < 1 ? undefined : `${kilometres.format(far)}\u00A0km entfernt`;
}
