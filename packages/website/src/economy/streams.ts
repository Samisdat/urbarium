import { WAGE } from '@urbarium/data';

import { barnOf, labourOf, sharesOf } from '../scene/labour.ts';
import { HARVESTS, sumOf, TITHE_ON } from './book.ts';
import { duesOf, lordsOf } from './dues.ts';

import type { Book, Harvest, Node, NodeId, Stream, Till } from './book.ts';
import type { Hamlet, Outline, Records } from './ledger.ts';
import type { Village } from '@urbarium/data';

interface World {
    scene: Hamlet;
    records: Records;
    village: Village | undefined;
    books: readonly Book[];
    /** Names by house, as far as a profile knows them. */
    landlords: Outline['landlords'];
    /** Only where a manor gathers everything for its lord. */
    estate: Outline['estate'];
    title: string;
}

const perHarvest = (amount: (harvest: Harvest, grains: number) => number): Record<Harvest, number> => ({
    schlecht: amount('schlecht', HARVESTS[0].grains),
    mittel: amount('mittel', HARVESTS[1].grains),
    gut: amount('gut', HARVESTS[2].grains),
});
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
                      amount: perHarvest((_, grains) => barn(grains)?.others ?? 0),
                  },
                  {
                      from: 'hof',
                      to: 'zehntherr',
                      good: 'korn',
                      what: TITHE_ON,
                      amount: perHarvest((_, grains) => barn(grains)?.given ?? 0),
                  },
              ];
    const own = TILLS.map((till): Stream => ({
        from: till,
        to: till === 'dorf' && scene.barn ? 'hof' : 'zehntherr',
        good: 'korn',
        what: 'Zehnt',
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
                amount: always(tonnes),
            },
        ];
    });
}

/** Grain for the smith, the miller and the others. Without one in the village it goes elsewhere. */
function crafts({ scene, records, books }: World): Stream[] {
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
            amount: always(paidBy(till)),
        }));
        if (holder === undefined) return 'outside' in craft.pay ? [] : paid;
        const owner = books.find(({ id }) => id === scene.manor?.id);
        const rent = share.find(({ id }) => id === owner?.id)?.earned[0]?.tonnes ?? 0;
        return [
            ...paid,
            ...('outside' in craft.pay
                ? [
                      {
                          from: 'aussen' as const,
                          to: holder.till,
                          good: 'korn' as const,
                          what: craft.name,
                          amount: always(craft.pay.outside),
                      },
                  ]
                : []),
            ...(owner === undefined
                ? []
                : [
                      {
                          from: holder.till,
                          to: owner.till,
                          good: 'korn' as const,
                          what: `Anteil am ${craft.name}`,
                          amount: always(rent),
                      },
                  ]),
        ];
    });
}

/** Days go one way, grain comes back. What nobody in the village pays for is looked for elsewhere. */
function labour({ scene, records, books }: World): Stream[] {
    const years = perHarvest((_, grains) => grains);
    const at = (harvest: Harvest) => labourOf(scene, records.deliveries, records.crafts, years[harvest]);
    return [
        ...(['hof', 'ritter'] as const).flatMap((till): Stream[] => {
            const tonnes = perHarvest(harvest =>
                at(harvest)
                    .wages.filter(({ id }) => inTill(books, till).some(book => book.id === id))
                    .reduce((sum, wage) => sum + wage.tonnes, 0)
            );
            return [
                { from: till, to: 'dorf', good: 'korn', what: 'Tagelohn', amount: tonnes },
                {
                    from: 'dorf',
                    to: till,
                    good: 'arbeit',
                    what: 'Tagelöhner',
                    amount: perHarvest(harvest => tonnes[harvest] / WAGE),
                },
            ];
        }),
        {
            from: 'dorf',
            to: 'aussen',
            good: 'arbeit',
            what: 'Lohnarbeit, Arbeitgeber offen',
            amount: perHarvest(harvest => at(harvest).open),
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
                      amount: always(purse.income.marks * 144),
                  },
                  ...(service === undefined
                      ? []
                      : [
                            {
                                from: 'ritter' as const,
                                to: 'graf' as const,
                                good: 'arbeit' as const,
                                what: service.name,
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

const people = (books: readonly Book[]) => `${books.reduce((sum, book) => sum + book.people, 0)} Menschen`;
const nameOfRole = (village: Village | undefined, wanted: string) =>
    village?.powers.find(({ role }) => role === wanted)?.name;

/** Somebody outside is only shown if something flows, so an empty name never gets on the page. */
function outsiders({ scene, records, village, estate, landlords }: World): Node[] {
    const tithe = estate?.lord ?? nameOfRole(village, 'Zehntherr');
    const landlord = nameOfRole(village, 'Grundherr des größten Hofs');
    // One box for both, as long as both are the same.
    if (landlord !== undefined && landlord !== tithe) {
        throw new Error(`${scene.name}: Grundherr und Zehntherr brauchen eigene Kästen in der Ansicht Wirtschaft`);
    }
    const places = new Set(scene.parts.map(({ place }) => place));
    const farms = records.deliveries.flatMap(({ from, to }) =>
        'settlement' in from && from.lord === undefined && places.has(to) ? [from.settlement] : []
    );
    const counts = records.purses
        .filter(({ family }) => scene.homes.some(({ estate }) => estate?.family === family))
        .map(({ income: { from } }) => records.lords[from]?.name ?? from);
    return [
        { id: 'zehntherr', name: tithe ?? 'Zehntherr', note: tithe ? '' : 'offen', isOpen: !tithe },
        { id: 'hoefe', name: estate?.farms ?? farms.join(', '), note: 'Höfe', isOpen: false },
        { id: 'graf', name: counts.join(', '), note: '', isOpen: false },
        ...lordsOf(landlords),
        { id: 'aussen', name: 'Andere Orte', note: 'offen', isOpen: true },
    ];
}

/** Who stands at the ends of the streams. */
export function nodesOf(world: World, streams: readonly Stream[]): Node[] {
    const { village, books, title } = world;
    const family = village?.powers.find(({ opens }) => opens?.kind === 'family')?.name;
    const house = (id: 'hof' | 'ritter', name?: string) =>
        inTill(books, id).map((book): Node => ({
            id,
            name: name ?? book.name,
            note: people([book]),
            book: book.id,
            isOpen: false,
        }));
    return [
        ...outsiders(world),
        ...house('hof'),
        ...house('ritter', family),
        { id: 'dorf' as const, name: title, note: people(inTill(books, 'dorf')), isOpen: false },
    ].filter(({ id }) => streams.some(({ from, to }) => from === id || to === id));
}
