import { toPoints } from '../geometry.ts';

import type { Point } from '@urbarium/grid';

export type Rank = 'grosser-bauer' | 'bauer' | 'koetter';

/** A piece of ground that somebody could plough. */
export interface Plot extends Point {
    hectares: number;
    /** From 0 for the best ground to 1 for ground that is hardly worth it. */
    effort: number;
}

/** A house that exists already, with the land it needs. */
export interface Settled extends Point {
    id: string;
    hectares: number;
    /** Land that is certainly its own, like the fields of a village. */
    owns?: (plot: Plot) => boolean;
}

interface Farmstead extends Point {
    rank: Rank;
    hectares: number;
    /** Metres to the middle of its plots, on average. */
    way: number;
}

interface Need {
    rank: Rank;
    count: number;
    hectares: number;
}

interface Result {
    farms: Farmstead[];
    /** For each plot the index of its farm, counted through `settled` first, or undefined. */
    owners: (number | undefined)[];
    /** Places of 1846 that stay empty. */
    empty: Point[];
}

/** Nobody walks further than this to his own field. */
const REACH = 900;
/** The fields of a farm lie close around it, on average no further away than this. */
const CLOSE = 300;
/** A large farm had no second one next door. */
const APART: Record<Rank, number> = { 'grosser-bauer': 700, bauer: 180, koetter: 60 };
/** A site this close to a house that exists is the same place, drawn a little differently. */
const SAME = 130;

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** The nearest and best free plots, until there are enough. Poor ground counts as further away. */
function claim(at: Point, hectares: number, plots: readonly Plot[], isFree: (index: number) => boolean) {
    const near = plots
        .map((plot, index) => ({ index, far: distance(at, plot), cost: distance(at, plot) * (1 + plot.effort) }))
        .filter(({ index, far }) => far <= REACH && isFree(index))
        .toSorted((a, b) => a.cost - b.cost || a.index - b.index);
    const taken: number[] = [];
    let [sum, way, cost] = [0, 0, 0];
    for (const plot of near) {
        const size = plots[plot.index]?.hectares ?? 0;
        if (sum + size / 2 > hectares) break;
        taken.push(plot.index);
        sum += size;
        way += plot.far * size;
        cost += plot.cost * size;
    }
    return { taken, sum, way: sum === 0 ? 0 : way / sum, cost: sum === 0 ? Infinity : cost / sum };
}

/**
 * Puts households on places of 1846: the large farms first, where good land lies close around them, then the others.
 * Cottagers come last and live next to a farm that gives them work. The same input gives the same farms.
 */
export function placeFarms(
    sites: readonly Point[],
    plots: readonly Plot[],
    settled: readonly Settled[],
    needs: readonly Need[]
): Result {
    const owners: (number | undefined)[] = plots.map(() => undefined);
    const isFree = (index: number) => owners[index] === undefined;
    const give = (taken: readonly number[], owner: number) => {
        for (const index of taken) owners[index] = owner;
    };
    for (const [owner, { owns }] of settled.entries()) {
        if (owns)
            give(
                plots.flatMap((plot, index) => (isFree(index) && owns(plot) ? [index] : [])),
                owner
            );
    }
    for (const [owner, house] of settled.entries()) {
        const has = plots.reduce((sum, { hectares }, index) => sum + (owners[index] === owner ? hectares : 0), 0);
        give(claim(house, Math.max(0, house.hectares - has), plots, isFree).taken, owner);
    }

    let open = sites.filter(site => toPoints(site, settled) > SAME);
    const farms: Farmstead[] = [];
    const settle = (site: Point, rank: Rank, hectares: number) => {
        const { taken, sum, way } = claim(site, hectares, plots, isFree);
        give(taken, settled.length + farms.length);
        farms.push({ x: site.x, y: site.y, rank, hectares: sum, way });
        open = open.filter(other => other !== site);
    };
    for (const { rank, count, hectares } of needs) {
        for (let placed = 0; placed < count; placed++) {
            const houses = [...settled, ...farms];
            const choices = open
                .filter(site => toPoints(site, rank === 'grosser-bauer' ? farms : houses) >= APART[rank])
                .map(site => ({ site, land: claim(site, hectares, plots, isFree) }))
                // Not enough land in reach means that this farm did not exist.
                .filter(({ land }) => land.sum >= hectares * 0.9 && land.way <= CLOSE)
                .map(({ site, land }) => ({
                    site,
                    score:
                        rank === 'koetter'
                            ? toPoints(
                                  site,
                                  houses.filter(house => house.hectares > 5)
                              )
                            : land.cost,
                }))
                .toSorted((a, b) => a.score - b.score || a.site.x - b.site.x || a.site.y - b.site.y);
            const [best] = choices;
            if (best === undefined) break;
            settle(best.site, rank, hectares);
        }
    }
    return { farms, owners, empty: open };
}
