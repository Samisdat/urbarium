import { PENCE, WAGE } from '@urbarium/data';

import { barnOf, helpAt, labourOf, leaseOf, sharesOf, total } from '../scene/labour.ts';
import { forHarvests, grainNamed, sumOf, SURPLUS, TITHE_ON } from './book.ts';
import { duesOf, unknownLord } from './dues.ts';

import type { Book, Harvest, Link, NodeId, Stream, Till } from './book.ts';
import type { Hamlet, Outline, Records } from './ledger.ts';
import type { Village } from '@urbarium/data';

export interface World {
    scene: Hamlet;
    records: Records;
    village: Village | undefined;
    books: readonly Book[];
    /** Names by house, as far as a settlement knows them. */
    landlords: Outline['landlords'];
    /** Only where a manor gathers everything for its lord. */
    estate: Outline['estate'];
    links: readonly Link[];
    title: string;
}

const perHarvest = (amount: (harvest: Harvest, grains: number) => number): Record<Harvest, number> =>
    forHarvests((grains, harvest) => amount(harvest, grains));
const always = (amount: number) => perHarvest(() => amount);
const TILLS: readonly Till[] = ['dorf', 'hof', 'ritter'];
const inTill = (books: readonly Book[], till: Till) => books.filter(book => book.till === till);

/** Seed stays at home, but the tenth part goes to somebody, known or not. */
function tithes({ books, scene, records }: World): Stream[] {
    const barn = (grains: number) => barnOf(scene, records.deliveries, grains);
    const passed: Stream[] =
        scene.barn === undefined
            ? []
            : [
                  {
                      from: 'hoefe',
                      to: 'hof',
                      good: 'korn',
                      what: 'Zehnt aus dem Umland',
                      cause: 'pflicht' as const,
                      amount: perHarvest((_, grains) => barn(grains)?.others ?? 0),
                  },
                  {
                      from: 'hof',
                      to: 'zehntherr',
                      good: 'korn',
                      what: TITHE_ON,
                      cause: 'pflicht' as const,
                      amount: perHarvest((_, grains) => barn(grains)?.given ?? 0),
                  },
                  {
                      from: 'hof',
                      to: 'zehntherr',
                      good: 'korn',
                      what: SURPLUS,
                      cause: 'pflicht' as const,
                      amount: perHarvest(harvest =>
                          sumOf(inTill(books, 'hof').flatMap(({ grain }) => grainNamed(grain[harvest], SURPLUS)))
                      ),
                  },
              ];
    const own = TILLS.map((till): Stream => ({
        from: till,
        to: till === 'dorf' && scene.barn ? 'hof' : 'zehntherr',
        good: 'korn',
        what: 'Zehnt',
        cause: 'pflicht' as const,
        amount: perHarvest(harvest =>
            sumOf(inTill(books, till).flatMap(({ grain }) => grain[harvest].out.filter(({ kind }) => kind === 'zehnt')))
        ),
    }));
    return [...own, ...passed];
}

function deliveries({ scene, records, books }: World): Stream[] {
    const tillAt = (place: string): Till | undefined => {
        const part = scene.parts.find(candidate => candidate.place === place);
        const home = scene.homes.find(({ estate }) => estate?.family === place);
        return books.find(({ id }) => id === part?.id || id === home?.id)?.till;
    };
    return records.deliveries.flatMap(({ name, tonnes, from, to }): Stream[] => {
        const giver = 'place' in from ? tillAt(from.place) : undefined;
        const taker = tillAt(to);
        if (giver === undefined && taker === undefined) return [];
        const outside: NodeId = 'lord' in from && from.lord !== undefined ? 'graf' : 'hoefe';
        return [
            {
                from: giver ?? outside,
                to: taker ?? 'zehntherr',
                good: 'korn',
                what: name,
                cause: 'pflicht' as const,
                amount: always(tonnes),
            },
        ];
    });
}

/** Grain for the smith, the miller and the others. Without one in the village it goes elsewhere. */
function crafts({ scene, records, books, links, landlords }: World): Stream[] {
    return records.crafts.flatMap(craft => {
        const share = sharesOf(scene, [craft]);
        const holder = books.find(({ id }) => id === scene.homes.find(({ trade }) => trade === craft.trade)?.id);
        const paidBy = (till: Till) =>
            share
                .filter(({ id }) => inTill(books, till).some(book => book.id === id))
                .reduce(
                    (sum, { paid }) => sum + sumOf(paid.map(({ craft: name, tonnes }) => ({ name, amount: tonnes }))),
                    0
                );
        const paid = TILLS.filter(till => till !== holder?.till).map((till): Stream => ({
            from: till,
            to: holder?.till ?? 'aussen',
            good: 'korn',
            what: craft.name,
            cause: 'tausch' as const,
            amount: always(paidBy(till)),
            isOpen: holder === undefined && !links.some(({ isOut, what }) => isOut && what === craft.name),
        }));
        const orders = total((scene.orders ?? []).filter(({ trade }) => trade === craft.trade));
        if (holder === undefined) return 'outside' in craft.pay ? [] : paid;
        const owner = books.find(({ id }) => id === scene.manor?.id);
        const rent = share.find(({ id }) => id === owner?.id)?.earned[0]?.tonnes ?? 0;
        const lease = share.flatMap(({ paid: given }) => given.filter(pay => pay.craft === leaseOf(craft)));
        return [
            ...paid,
            {
                from: 'aussen',
                to: holder.till,
                good: 'korn',
                what: `${craft.name} der Nachbarn`,
                cause: 'tausch' as const,
                amount: always(orders),
            },
            ...('outside' in craft.pay
                ? [
                      {
                          from: 'aussen' as const,
                          to: holder.till,
                          good: 'korn' as const,
                          what: craft.name,
                          cause: 'tausch' as const,
                          amount: always(craft.pay.outside),
                          isOpen: true,
                      },
                  ]
                : []),
            ...(owner === undefined
                ? [
                      {
                          from: holder.till,
                          to: unknownLord(landlords),
                          good: 'korn' as const,
                          what: leaseOf(craft),
                          cause: 'tausch' as const,
                          amount: always(total(lease)),
                          isOpen: true,
                      },
                  ]
                : [
                      {
                          from: holder.till,
                          to: owner.till,
                          good: 'korn' as const,
                          what: `Anteil am ${craft.name}`,
                          cause: 'tausch' as const,
                          amount: always(rent),
                      },
                  ]),
        ];
    });
}

/** Days go one way, grain comes back. First in the village, then with neighbours. The rest is still looked for. */
function labour({ scene, records, books }: World): Stream[] {
    const at = forHarvests(grains => labourOf(scene, records.deliveries, records.crafts, grains));
    const helped = (side: 'paid' | 'earned', where: 'here' | 'abroad', grains: number, of: readonly Book[]) =>
        of.reduce((sum, { id }) => sum + helpAt(scene, grains, id)[side][where], 0);
    const paidBy = (till: Till, where: 'here' | 'abroad') =>
        perHarvest((harvest, grains) => {
            const own = inTill(books, till);
            const wages = at[harvest].wages.filter(({ id }) => own.some(book => book.id === id));
            return (
                wages.reduce((sum, { tonnes, abroad }) => sum + (where === 'here' ? tonnes : abroad), 0) +
                helped('paid', where, grains, own)
            );
        });
    const both = (from: NodeId, to: NodeId, tonnes: Record<Harvest, number>, what: string): Stream[] => [
        { from, to, good: 'korn', what: 'Tagelohn', cause: 'tausch', amount: tonnes },
        {
            from: to,
            to: from,
            good: 'arbeit',
            what,
            cause: 'tausch',
            amount: perHarvest(harvest => tonnes[harvest] / WAGE),
        },
    ];
    const away = perHarvest(
        (harvest, grains) =>
            at[harvest].cottages.reduce((sum, { abroad }) => sum + abroad, 0) * WAGE +
            helped('earned', 'abroad', grains, books)
    );
    return [
        ...(['hof', 'ritter'] as const).flatMap(till => both(till, 'dorf', paidBy(till, 'here'), 'Tagelöhner')),
        ...TILLS.flatMap(till => both(till, 'aussen', paidBy(till, 'abroad'), 'Tagelöhner der Nachbarn')),
        ...both('aussen', 'dorf', away, 'Tagelöhner bei Nachbarn'),
        {
            from: 'dorf',
            to: 'aussen',
            good: 'arbeit',
            what: 'Lohnarbeit, Arbeitgeber offen',
            cause: 'tausch' as const,
            amount: perHarvest(harvest => at[harvest].open),
            isOpen: true,
        },
    ];
}

/** Silver of the count for the knights, and their days for him. */
function pay({ scene, records, books }: World): Stream[] {
    const purse = records.purses.find(({ family }) => scene.homes.some(({ estate }) => estate?.family === family));
    const service = books
        .find(({ till }) => till === 'ritter')
        ?.work.days.find(({ name }) => name.startsWith('Dienst auf'));
    return [
        ...(purse === undefined
            ? []
            : [
                  {
                      from: 'graf' as const,
                      to: 'ritter' as const,
                      good: 'geld' as const,
                      what: purse.income.name,
                      cause: 'pflicht' as const,
                      amount: always(purse.income.marks * PENCE),
                  },
                  ...(service === undefined
                      ? []
                      : [
                            {
                                from: 'ritter' as const,
                                to: 'graf' as const,
                                good: 'arbeit' as const,
                                what: service.name,
                                cause: 'pflicht' as const,
                                amount: always(service.amount),
                            },
                        ]),
              ]),
    ];
}

/** Everything that crosses the border of a till in at least one kind of year. */
export const streamsOf = (world: World): Stream[] =>
    [
        ...tithes(world),
        ...deliveries(world),
        ...crafts(world),
        ...labour(world),
        ...duesOf(world),
        ...pay(world),
    ].filter(({ amount }) => Object.values(amount).some(value => value > 0.005));
