import activities from '../../../data/activities.json' with { type: 'json' };
import animals from '../../../data/animals.json' with { type: 'json' };
import customs from '../../../data/customs.json' with { type: 'json' };
import goods from '../../../data/goods.json' with { type: 'json' };
import needs from '../../../data/needs.json' with { type: 'json' };
import ranks from '../../../data/ranks.json' with { type: 'json' };

/** The data count grain in kilograms, the accounts in tonnes. */
const inTonnes = (kilograms: number) => kilograms / 1000;

const farmOf = ({ land, people, stock }: (typeof ranks)['bauer']) => ({
    hectares: land.hectares,
    people: people.count,
    horses: stock.count.pferd,
});
/** What a farm of each rank has (steps 18 and 20). */
export const FARMS = {
    koetter: farmOf(ranks.koetter),
    bauer: farmOf(ranks.bauer),
    'grosser-bauer': farmOf(ranks['grosser-bauer']),
    fronhof: farmOf(ranks.fronhof),
} as const;
type Farm = keyof typeof FARMS;

/** Tonnes for one hectare that is sown, for one person and for one horse a year. */
const SEED = inTonnes(activities.ackerbau.in.korn);
export const PERSON = inTonnes(needs.mensch.uses.korn);
const HORSE = inTonnes(needs.pferd.uses.korn);
/** Share of the grain in store that spoils before somebody eats it (`docs/kalorien-bilanz.md`). */
export const SPOILT = needs.speicher.share;
/** Tonnes that have to be in store, so that so many can be eaten. What leaves the house after the harvest is not counted. */
const inStore = (eaten: number) => eaten / (1 - SPOILT);
/** Grains that one seed brings in a bad, a middling and a good year. */
export const GRAINS = activities.ackerbau.grains;
const YIELD = GRAINS.mittel;
const TITHE = customs.zehnt.value;
const SOWN = activities.ackerbau.fields.sown / activities.ackerbau.fields.of;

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
const { streitross, pferd } = ranks.rittersitz.stock.count;
export const MOUNTS = {
    horses: streitross + pferd,
    oats: streitross * inTonnes(needs.streitross.uses.korn) + pferd * HORSE,
} as const;

/** Tonnes of grain in store for knights who have a house, but no fields of their own. */
export const needOfKnights = (people: number): number => inStore(people * PERSON + MOUNTS.oats);

/** Tonnes of oats in store for the horses of a knight who farms himself. */
export const OATS_IN_STORE = inStore(MOUNTS.oats);

/** Tonnes of grain for a day of work. Assumed, a family of five with 1.2 ha had to work about 130 days in 1299 (step 20). */
export const WAGE = inTonnes(customs.tagelohn.value);

/** Working days in a year, without Sundays and feasts. */
export const WORKDAYS = customs.arbeitstage.value;
/** The share of a year's need that a manor keeps in store for a worse one. */
export const RESERVE = customs['vorrat-fronhof'].value;
/** The share of a year's need that a house may have left in a middling year (ADR 0054). */
export const PILE = customs.ueberschuss.value;
/** Pence in a mark of Cologne. */
export const PENCE = customs.mark.value;

/** What a farm of this rank can give away without going hungry. Small farmers share a team, so each keeps one horse (ADR 0044). */
export const surplusOf = (rank: Farm): number =>
    Math.max(0, grainOf(FARMS[rank].hectares) - needOf(rank, rank === 'bauer' ? 1 : undefined));

/** All kinds of work, with the days they take and the months they fall in, as far as anybody has counted them. */
export const ACTIVITIES = activities;
export type ActivityId = keyof typeof activities;

/** What every kind of animal gives and eats in kilograms, and its price in pence. */
export const ANIMALS = animals;
export type AnimalId = keyof typeof animals;
/** Pence for a kilogram of cheese. */
export const CHEESE = goods.kaese.price.amount;
/** Tonnes of firewood a year for every kind of house (step 18). */
export const FIREWOOD = {
    koetter: ranks.koetter.wood.tonnes,
    bauer: ranks.bauer.wood.tonnes,
    'grosser-bauer': ranks['grosser-bauer'].wood.tonnes,
    fronhof: ranks.fronhof.wood.tonnes,
    pfarrhof: ranks.pfarrhof.wood.tonnes,
    rittersitz: ranks.rittersitz.wood.tonnes,
} as const;
/** Weeks in which the hay and the grain have to be brought in. */
export const WEEKS = { heuernte: customs.heuernte.value, ernte: customs.ernte.value } as const;
/** How much longer a day is in these weeks than in the rest of the year. */
export const LONGER = customs.erntetag.value / customs.arbeitstag.value;
