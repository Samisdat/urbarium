import { toPoints } from '../geometry.ts';
import { noise } from '../random.ts';

import type { Rank } from './place.ts';
import type { Point } from '@urbarium/grid';

/** One thing about a place that may have mattered to whoever built there, with the bounds of its classes. */
export interface Trait {
    at: (point: Point) => number;
    bounds: readonly number[];
}

/**
 * How much more often farms of 1846 stand on ground like this than chance would have it, as a logarithm. It tells little:
 * learned in one half of the land it ranks a farm of the other half above open ground in 60 of 100 cases, and a coin would
 * in 50. So it only weighs the lot and decides nothing.
 */
export function likeness(farms: readonly Point[], ground: readonly Point[], traits: readonly Trait[]) {
    const weights = traits.map(({ at, bounds }) => {
        const classOf = (point: Point) => bounds.filter(bound => at(point) > bound).length;
        const shares = (points: readonly Point[]) => {
            const classes = points.map(classOf);
            // One more in every class, so an empty one does not rule anything out.
            return [0, ...bounds].map(
                (_, index) =>
                    (classes.filter(other => other === index).length + 1) / (points.length + bounds.length + 1)
            );
        };
        const [own, all] = [shares(farms), shares(ground)];
        const gains = own.map((share, index) => Math.log(share / (all[index] ?? 1)));
        return (point: Point) => gains[classOf(point)] ?? 0;
    });
    return (point: Point) => weights.reduce((sum, weigh) => sum + weigh(point), 0);
}

interface House extends Point {
    id: string;
    rank?: string;
}

/** Metres to a place of 1846. Closer than this it is the same place. */
export const SAME = 130;

/** Metres to the next house, and for a large farm to the next large one (see place.ts). */
const APART: Record<Rank, number> = { 'grosser-bauer': 180, bauer: 180, koetter: 60 };
const LARGE = 1000;
/** Nobody lived alone with two hectares: work lies within this many metres. */
const WORK = 600;

const isRank = (rank: string | undefined): rank is Rank => rank !== undefined && rank in APART;
/** A number for a name, so a house draws the same lot whoever else is in the list. */
const numberOf = (id: string) =>
    Array.from(id).reduce((sum, letter) => (sum * 31 + (letter.codePointAt(0) ?? 0)) % 1_000_003, 7);

/** Draws by lot who lived on a place that was given up later: as many of each rank as `counts` says. */
export function drawn<T extends House>(
    houses: readonly T[],
    counts: Readonly<Record<Rank, number>>,
    seed: number
): T[] {
    return (['grosser-bauer', 'bauer', 'koetter'] as const).flatMap(rank =>
        houses
            .filter(house => house.rank === rank)
            .toSorted(
                (a, b) => noise(numberOf(a.id), 0, seed) - noise(numberOf(b.id), 0, seed) || a.id.localeCompare(b.id)
            )
            .slice(0, counts[rank])
    );
}

/**
 * Gives the houses in `leaving` a place where nobody lived in 1846. Ground that looks like the places of 1846 has better
 * chances, and the lot decides.
 */
export function resettle<T extends House>(
    houses: readonly T[],
    leaving: readonly T[],
    places: readonly Point[],
    weigh: (place: Point) => number,
    seed: number
): T[] {
    const moved = new Map<string, T>();
    for (const house of leaving) {
        if (!isRank(house.rank)) continue;
        const { rank } = house;
        // Those who still wait for their new place do not count with the old one.
        const others = houses.flatMap(other => {
            if (other.id === house.id) return [];
            const isWaiting = leaving.some(({ id }) => id === other.id) && !moved.has(other.id);
            return isWaiting ? [] : [moved.get(other.id) ?? other];
        });
        const large = others.filter(other => other.rank === 'grosser-bauer');
        const farms = others.filter(other => other.rank !== 'koetter');
        const [best] = places
            .filter(
                place =>
                    toPoints(place, others) >= APART[rank] &&
                    (rank !== 'grosser-bauer' || toPoints(place, large) >= LARGE) &&
                    (rank !== 'koetter' || toPoints(place, farms) <= WORK)
            )
            .map(place => {
                const lot = Math.min(
                    0.999_999,
                    Math.max(1e-6, noise(Math.round(place.x), Math.round(place.y), seed + numberOf(house.id)))
                );
                // The largest of these sums falls on each place as often as its weight says.
                return { place, score: weigh(place) - Math.log(-Math.log(lot)) };
            })
            .toSorted((a, b) => b.score - a.score);
        if (best === undefined) throw new Error(`no place for ${house.id}`);
        moved.set(house.id, { ...house, x: Math.round(best.place.x), y: Math.round(best.place.y) });
    }
    return houses.map(house => moved.get(house.id) ?? house);
}
