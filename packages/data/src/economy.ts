/** Start values of ours for a farm of each rank (steps 18 and 20). Bastian approved the hectares on 2026-12-29. */
export const FARMS = {
    koetter: { hectares: 2, people: 5, horses: 0 },
    bauer: { hectares: 10, people: 6, horses: 2 },
    'grosser-bauer': { hectares: 20, people: 6, horses: 4 },
    fronhof: { hectares: 45, people: 15, horses: 6 },
} as const;
type Farm = keyof typeof FARMS;

/** Tonnes for one hectare that is sown, for one person and for one horse a year. */
const SEED = 0.15;
export const PERSON = 0.25;
const HORSE = 0.4;
/** Share of the grain in store that spoils before somebody eats it (`docs/kalorien-bilanz.md`). */
export const SPOILT = 0.1;
/** Tonnes that have to be in store, so that so many can be eaten. What leaves the house after the harvest is not counted. */
const inStore = (eaten: number) => eaten / (1 - SPOILT);
/** Grains that one seed brings in a middling year. */
const YIELD = 4;
const TITHE = 0.1;
const SOWN = 2 / 3;

/** Tonnes that somebody cuts in a year, and what of it is seed for the next one and tithe. */
export function harvestIn(hectares: number, grains: number = YIELD) {
    const seed = hectares * SOWN * SEED;
    return { cut: seed * grains, seed, tithe: seed * grains * TITHE };
}

/** Tonnes of grain that are left of the harvest once the seed and the tithe are gone. */
export function grainOf(hectares: number, grains: number = YIELD): number {
    const { cut, seed, tithe } = harvestIn(hectares, grains);
    return cut - seed - tithe;
}

/** Kilograms of one hectare that bears grain this year: what is cut, and what of it is seed and tithe. */
export const harvestOf = (hectares: number) => {
    const cut = hectares * SEED * YIELD * 1000;
    return { cut, seed: hectares * SEED * 1000, tithe: cut * TITHE };
};

/** Tonnes of grain that a farm needs in store for its people and horses for a year. Farms that share a team keep fewer horses. */
export const needOf = (rank: Farm, horses: number = FARMS[rank].horses): number =>
    inStore(FARMS[rank].people * PERSON + horses * HORSE);

/**
 * Tonnes of oats a year for the three horses of a knight: a warhorse, a horse to ride and one for the baggage. Royal stables
 * gave a warhorse about 5.4 kg a day and a carthorse about 2.2 kg, here for half a year, in summer they graze (step 20).
 */
export const MOUNTS = { horses: 3, oats: 1 + 2 * HORSE } as const;

/** Tonnes of grain in store for knights who have a house, but no fields of their own. */
export const needOfKnights = (people: number): number => inStore(people * PERSON + MOUNTS.oats);

/** Tonnes of oats in store for the horses of a knight who farms himself. */
export const OATS_IN_STORE = inStore(MOUNTS.oats);

/** Tonnes of grain for a day of work. Assumed, a family of five with 1.2 ha had to work about 130 days in 1299 (step 20). */
export const WAGE = 0.005;

/** What a farm of this rank can give away without going hungry. Small farmers share a team, so each keeps one horse (ADR 0044). */
export const surplusOf = (rank: Farm): number =>
    Math.max(0, grainOf(FARMS[rank].hectares) - needOf(rank, rank === 'bauer' ? 1 : undefined));
