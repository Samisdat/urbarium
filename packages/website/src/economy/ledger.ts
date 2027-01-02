import { harvestIn, PENCE, PERSON, RESERVE, SPOILT, WAGE, WORKDAYS } from '@urbarium/data';
import { LIVESTOCK } from '@urbarium/scene';

import { nameOf } from '../scene/labels.ts';
import { barnOf, craftDaysOf, helpAt, horsesOf, labourOf, peopleOf, rankOf, sharesOf, total } from '../scene/labour.ts';
import { balancesOf } from '../scene/supply.ts';
import { forHarvests, grainNamed, restOf, SURPLUS, TITHE_ON, WAGES } from './book.ts';
import { throughManor } from './estate.ts';
import { nodesOf } from './nodes.ts';
import { streamsOf } from './streams.ts';

import type { World } from '../scene/labour.ts';
import type { Book, Flow, GrainEntry, GrainKind, Ledger, Link, Reason, Till } from './book.ts';
import type { Craft, Delivery, Estate, Means, Purse, Village } from '@urbarium/data';
import type { Part, Scene } from '@urbarium/scene';

/** What the economy needs of a village. Where no scene exists, data/settlements gives it (`outline.ts`). */
export type Hamlet = World & Pick<Scene, 'name'>;

/** What a settlement knows and a scene does not. */
export interface Outline {
    kind: string;
    /** Names by house. Where one is missing, nobody knows who owned it. */
    landlords: Readonly<Record<string, string>>;
    estate?: Estate & { lord: string };
    /** Pence by house, from a source. */
    rents: Readonly<Record<string, number>>;
    reasons: Readonly<Record<string, Reason>>;
}

/** What else is known beside the houses. */
export interface About {
    /** Only where the village has a scene. */
    village?: Village | undefined;
    /** Only where it has none. */
    outline?: Outline;
    links?: readonly Link[];
}

const TRADES = { schmied: 'Schmiede', mueller: 'Mühle', kalkbrenner: 'Kalkofen', hirte: 'Hüten' } as const;

/** Everything the page knows about work and dues. */
export interface Records {
    deliveries: readonly Delivery[];
    crafts: readonly Craft[];
    means: readonly Means[];
    purses: readonly Purse[];
    lords: Readonly<Record<string, { name: string }>>;
}

/** The tills are kept apart, because their lords are. */
function tillOf({ id }: Pick<Part, 'id'>, { homes, manor }: Pick<Scene, 'homes' | 'manor'>): Till {
    if (homes.find(home => home.id === id)?.estate !== undefined) return 'ritter';
    return id === manor?.id ? 'hof' : 'dorf';
}

const houseOf = (part: Part): Means['house'] =>
    part.kind === 'rittersitz' || part.kind === 'pfarrhof' ? part.kind : rankOf(part);

const entry = (kind: GrainKind, name: string, amount: number): GrainEntry[] =>
    amount < 0.001 ? [] : [{ kind, name, amount }];

/** Where the grain of every house comes from and where it goes. */
function grainsOf(scene: Hamlet, { deliveries, crafts }: Records, grains: number): Map<string, Flow<GrainEntry>> {
    const { wages, cottages } = labourOf(scene, deliveries, crafts, grains);
    const shares = sharesOf(scene, crafts);
    const sharesAt = (id: string) => shares.find(share => share.id === id) ?? { paid: [], earned: [] };
    const wageAt = (id: string) => {
        const { tonnes, abroad } = wages.find(wage => wage.id === id) ?? { tonnes: 0, abroad: 0 };
        const { paid } = helpAt(scene, grains, id);
        return tonnes + abroad + paid.here + paid.abroad;
    };
    const earnedAt = (id: string, where: 'here' | 'abroad') =>
        (cottages.find(cottage => cottage.id === id)?.[where] ?? 0) * WAGE + helpAt(scene, grains, id).earned[where];
    const barn = barnOf(scene, deliveries, grains);
    const flows = new Map(
        balancesOf(scene, deliveries, grains).map(({ id, place, family, hectares, needed }) => {
            const part = scene.parts.find(candidate => candidate.id === id);
            const { paid, earned } = sharesAt(id);
            const { cut, seed, tithe } = harvestIn(hectares, grains);
            const eaten = part === undefined ? 0 : peopleOf(part) * PERSON;
            const got = deliveries.filter(({ to }) => to === place || to === family);
            const given = deliveries.filter(({ from }) => 'place' in from && from.place === place);
            const tithes = id === scene.manor?.id && barn ? barn : { village: 0, others: 0, given: 0 };
            return [
                id,
                {
                    in: [
                        ...entry('ernte', 'Ernte', cut),
                        ...got.flatMap(({ name, tonnes }) => entry('lieferung', name, tonnes)),
                        ...entry('lieferung', 'Zehnt des Dorfs', tithes.village),
                        ...entry('lieferung', 'Zehnt aus dem Umland', tithes.others),
                        ...earned.flatMap(({ craft, tonnes }) =>
                            entry('gewerk', id === scene.manor?.id ? `Anteil am ${craft}` : craft, tonnes)
                        ),
                        ...entry('lohn', 'Tagelohn im Dorf', earnedAt(id, 'here')),
                        ...entry('lohn', 'Tagelohn bei Nachbarn', earnedAt(id, 'abroad')),
                    ],
                    out: [
                        ...entry('saat', 'Saat für das nächste Jahr', seed),
                        ...entry('zehnt', 'Zehnt', tithe),
                        ...given.flatMap(({ name, tonnes }) => entry('abgabe', name, tonnes)),
                        ...entry('abgabe', TITHE_ON, tithes.given),
                        ...entry('zahlung', 'Gewerke', total(paid)),
                        ...entry('essen', 'Essen', eaten),
                        ...entry('pferde', 'Pferde', needed * (1 - SPOILT) - eaten),
                        ...entry('schwund', 'im Speicher verdorben', needed * SPOILT),
                        ...entry('abgabe', WAGES, wageAt(id)),
                    ],
                },
            ] as const;
        })
    );
    const manor = barn && scene.manor && flows.get(scene.manor.id);
    if (manor && scene.manor) {
        const needed = balancesOf(scene, deliveries).find(({ id }) => id === scene.manor?.id)?.needed ?? 0;
        const surplus = Math.max(0, restOf(manor) - needed * RESERVE);
        flows.set(scene.manor.id, { ...manor, out: [...manor.out, ...entry('abgabe', SURPLUS, surplus)] });
    }
    return flows;
}

/** Days that the house pays for, whoever does the work. */
const hiredIn = (flow: Flow<GrainEntry>) => (grainNamed(flow, WAGES)[0]?.amount ?? 0) / WAGE;

const usualRentOf = ({ money, rent }: Means) => money?.out.find(({ name }) => name === rent)?.amount ?? 0;

/** Knights get and spend silver, everybody else pence. */
function moneyOf(means: Means, purse: Purse | undefined, rent: number): Flow {
    if (purse === undefined) {
        const { in: got = [], out = [] } = means.money ?? {};
        return { in: got, out: out.map(entry => (entry.name === means.rent ? { ...entry, amount: rent } : entry)) };
    }
    return {
        in: [{ name: purse.income.name, amount: purse.income.marks * PENCE, cause: 'pflicht' }],
        out: purse.costs.map(({ name, marks, years }) => ({ name, amount: (marks / years) * PENCE, cause: 'tausch' })),
    };
}

function animalsOf(part: Part, scene: Hamlet): Book['animals'] {
    const pferd = horsesOf(part, scene);
    return part.kind === 'rittersitz'
        ? { pferd, rind: 0, schwein: 0, schaf: 0 }
        : { pferd, ...LIVESTOCK[rankOf(part)] };
}

const reasonsOf = ({ herd, money, work }: Means): Reason[] => [
    { title: 'Vieh', ...herd.why },
    ...(money === undefined ? [] : [{ title: 'Geld', ...money.why }]),
    { title: 'Arbeit', ...work.why },
];

/** What every house has, gets and gives, and what flows between the tills. */
export function ledgerOf(scene: Hamlet, records: Records, { village, outline, links = [] }: About): Ledger {
    const { crafts, means, purses } = records;
    const grain = forHarvests(grains => grainsOf(scene, records, grains));
    const houses = scene.parts.flatMap((part): Book[] => {
        const { schlecht, mittel, gut } = {
            schlecht: grain.schlecht.get(part.id),
            mittel: grain.mittel.get(part.id),
            gut: grain.gut.get(part.id),
        };
        if (schlecht === undefined || mittel === undefined || gut === undefined) return [];
        const mean = means.find(({ house }) => house === houseOf(part));
        if (mean === undefined) throw new Error(`${part.id}: für diesen Haushalt fehlt eine Datei in data/means`);
        const home = scene.homes.find(({ id }) => id === part.id);
        const craft = crafts.find(({ trade }) => trade === home?.trade);
        const days = mean.work.days;
        const rent = outline?.rents[part.id] ?? usualRentOf(mean);
        const why = outline?.reasons[part.id];
        return [
            {
                id: part.id,
                name: nameOf(part),
                till: tillOf(part, scene),
                house: mean.house,
                rank: home?.estate === undefined ? mean.name : 'Ritter',
                ...(craft && { craft: TRADES[craft.trade] }),
                isCottage: part.rank === 'koetter',
                people: peopleOf(part),
                animals: animalsOf(part, scene),
                grain: { schlecht, mittel, gut },
                herd: { in: mean.herd.in, out: mean.herd.out },
                money: moneyOf(
                    mean,
                    purses.find(({ family }) => family === home?.estate?.family),
                    rent
                ),
                rent,
                ...(why && { why }),
                work: {
                    service: 0,
                    all: mean.work.hands * WORKDAYS,
                    hired: forHarvests((_, harvest) => hiredIn({ schlecht, mittel, gut }[harvest])),
                    days:
                        craft === undefined
                            ? days
                            : [
                                  ...days,
                                  { name: TRADES[craft.trade], amount: craftDaysOf(scene, craft), cause: 'taetigkeit' },
                              ],
                },
            },
        ];
    });
    const title = `${outline?.kind ?? 'Dorf'} ${scene.name}`;
    const estate = outline?.estate;
    const books = estate ? throughManor(houses, estate) : houses;
    const world = { scene, records, village, books, landlords: outline?.landlords ?? {}, estate, links, title };
    const streams = streamsOf(world);
    const open = forHarvests(grains => labourOf(scene, records.deliveries, crafts, grains).open);
    return {
        village: scene.name,
        title,
        isOutline: outline !== undefined,
        books: books.toSorted((a, b) => b.people - a.people || sizeOf(b) - sizeOf(a)),
        nodes: nodesOf(world, streams),
        streams,
        links,
        open,
        reasons: Object.fromEntries(
            means
                .filter(({ house }) => books.some(book => book.house === house))
                .map(mean => [mean.house, reasonsOf(mean)])
        ),
    };
}

const sizeOf = ({ grain }: Book) => grain.mittel.in.find(({ kind }) => kind === 'ernte')?.amount ?? 0;
