import { FARMS, MOUNTS, PERSON, WAGE } from '@urbarium/data';
import { LIVESTOCK, PEOPLE } from '@urbarium/scene';

import { MIDDLING, tithesIn } from './barn.ts';
import { balancesOf } from './supply.ts';

import type { Barn } from './barn.ts';
import type { Craft, Delivery } from '@urbarium/data';
import type { Part, Scene } from '@urbarium/scene';

export interface World extends Pick<Scene, 'parts' | 'furlongs' | 'homes' | 'manor'> {
    /** One herd for the village, also where no fields are drawn that say who belongs to it. */
    hasCommonHerd?: boolean;
    /** Only where the manor gathers the tithe. */
    barn?: Barn;
    /** Tonnes that neighbours bring to a workshop of this village. */
    orders?: readonly { trade: Craft['trade']; tonnes: number }[];
    /** Tonnes of wages that go to cottagers of neighbours and that come from there, by the grains of one seed. */
    abroad?: Readonly<Record<number, { paid: number; earned: number }>>;
    /** Tonnes for cottagers with days to spare, where hands are missing, by the grains of one seed and by house. */
    help?: Readonly<Record<number, Readonly<Record<string, Help>>>>;
}

/** What a house pays for more hands or gets for its own, in the village and with neighbours. */
export interface Help {
    paid: { here: number; abroad: number };
    earned: { here: number; abroad: number };
}

interface Pay {
    craft: string;
    tonnes: number;
}

/** What one house gives for the crafts of the village and what it earns with its own. */
export interface Share {
    id: string;
    paid: Pay[];
    earned: Pay[];
}

export const total = (pays: readonly Pick<Pay, 'tonnes'>[]) => pays.reduce((sum, { tonnes }) => sum + tonnes, 0);
const isHome = ({ kind }: Part) => kind === 'hof' || kind === 'pfarrhof' || kind === 'rittersitz';
export const rankOf = ({ kind, rank }: Part) => rank ?? (kind === 'pfarrhof' ? 'bauer' : 'koetter');
export const peopleOf = (part: Part) => (part.kind === 'rittersitz' ? PEOPLE.rittersitz : FARMS[rankOf(part)].people);

export function horsesOf(part: Part, { homes }: World): number {
    const own = part.kind === 'rittersitz' ? 0 : part.team === undefined ? FARMS[rankOf(part)].horses : 1;
    return own + (homes.find(({ id }) => id === part.id)?.estate === undefined ? 0 : MOUNTS.horses);
}

/** Tonnes of grain that a house owes for one craft in a year. */
function costOf({ pay }: Craft, part: Part, world: World, isAlone: boolean): number {
    if ('share' in pay) return peopleOf(part) * PERSON * pay.share;
    if ('perHorse' in pay) return (horsesOf(part, world) * pay.perHorse) / 1000;
    // Whoever works alone keeps the animals at home, and knights have only horses.
    if (!('perHead' in pay) || isAlone || part.kind === 'rittersitz') return 0;
    const { rind, schwein, schaf } = LIVESTOCK[rankOf(part)];
    return (rind * pay.perHead.rind + schwein * pay.perHead.schwein + schaf * pay.perHead.schaf) / 1000;
}

/** What goes to the owner of the mill. */
export const leaseOf = ({ name }: Craft) => `Pacht aus dem ${name}`;

/** Everybody pays everybody else. Where the village lacks a craft, the grain leaves it. */
export function sharesOf(world: World, crafts: readonly Craft[]): Share[] {
    const homes = world.parts.filter(isHome);
    const holderOf = ({ trade }: Craft) => world.homes.find(home => home.trade === trade)?.id;
    const isAlone = (id: string) => !world.hasCommonHerd && !world.furlongs.some(({ owners }) => owners?.includes(id));
    const costs = crafts.map(craft => ({
        craft,
        holder: holderOf(craft),
        by: homes.map(part => ({
            id: part.id,
            tonnes: part.id === holderOf(craft) ? 0 : costOf(craft, part, world, isAlone(part.id)),
        })),
    }));
    const allOf = ({ craft, by }: (typeof costs)[number]) =>
        total(
            'outside' in craft.pay
                ? [{ tonnes: craft.pay.outside }]
                : [...by, ...(world.orders ?? []).filter(({ trade }) => trade === craft.trade)]
        );
    return homes.map(({ id }) => ({
        id,
        paid: costs.flatMap(cost => {
            const { craft, holder, by } = cost;
            const tonnes = by.find(entry => entry.id === id)?.tonnes ?? 0;
            // Without a manor the lease leaves the village.
            const lease = id === holder && world.manor === undefined ? allOf(cost) * craft.rent : 0;
            return [
                ...(tonnes === 0 ? [] : [{ craft: craft.name, tonnes }]),
                ...(lease === 0 ? [] : [{ craft: leaseOf(craft), tonnes: lease }]),
            ];
        }),
        earned: costs.flatMap(cost => {
            const { craft, holder } = cost;
            if (holder === undefined) return [];
            const kept = id === holder ? 1 - (world.manor === undefined ? 0 : craft.rent) : 0;
            const part = kept + (id === world.manor?.id ? craft.rent : 0);
            return part === 0 ? [] : [{ craft: craft.name, tonnes: allOf(cost) * part }];
        }),
    }));
}

const NO_HELP: Help = { paid: { here: 0, abroad: 0 }, earned: { here: 0, abroad: 0 } };
export const helpAt = ({ help }: World, grains: number, id: string): Help => help?.[grains]?.[id] ?? NO_HELP;

/** Days a year that somebody has to spend on his craft, more if more people come. */
export function craftDaysOf(world: World, craft: Craft): number {
    const { days } = craft;
    if (typeof days === 'number') return days;
    // Nobody pays himself, but the workshop of the lord keeps its part.
    const earned = total(sharesOf(world, [craft]).flatMap(share => share.earned));
    return (earned * 1000) / days.perDay;
}

/** The tithe of everybody but the manor, if it gathers it. */
export function barnOf(world: World, deliveries: readonly Delivery[], grains?: number) {
    if (world.barn === undefined) return;
    const fields = balancesOf(world, deliveries).filter(({ id }) => id !== world.manor?.id);
    return tithesIn(
        world.barn,
        fields.map(({ hectares }) => hectares),
        grains
    );
}

/** Days of paid work that the cottagers need, what the village can pay for, and what is still without an employer. */
export function labourOf(world: World, deliveries: readonly Delivery[], crafts: readonly Craft[], grains?: number) {
    const shares = sharesOf(world, crafts);
    const barn = barnOf(world, deliveries, grains);
    const houses = balancesOf(world, deliveries, grains).map(({ id, grown, needed, received, given }) => {
        const { paid = [], earned = [] } = shares.find(share => share.id === id) ?? {};
        const part = world.parts.find(other => other.id === id);
        return {
            id,
            isCottage: part?.rank === 'koetter',
            canPay: part?.kind !== 'rittersitz',
            left:
                grown +
                received +
                total(earned) -
                needed -
                given -
                total(paid) +
                (barn && id === world.manor?.id ? barn.village + barn.others - barn.given : 0),
        };
    });
    const cottages = houses.filter(({ isCottage }) => isCottage);
    const needed = cottages.map(({ id, left }) => ({ id, days: Math.max(0, -left) / WAGE }));
    const all = needed.reduce((sum, { days }) => sum + days, 0);
    const employers = houses.filter(({ isCottage, canPay, left }) => !isCottage && canPay && left > 0);
    const surplus = employers.reduce((sum, { left }) => sum + left, 0);
    const met = all === 0 ? 0 : Math.min(1, surplus / WAGE / all);
    const spent = all * met * WAGE;
    const { paid, earned } = world.abroad?.[grains ?? MIDDLING] ?? { paid: 0, earned: 0 };
    const open = all * (1 - met) - earned / WAGE;
    const shareOf = (days: number) => (all === 0 ? 0 : days / all);
    return {
        houses,
        needed: all,
        open,
        /** Tonnes that the village could still pay for work. */
        spare: surplus - spent - paid,
        /** Tonnes that each employer spends on wages, in the village and for cottagers of neighbours. */
        wages: employers.map(({ id, left }) => ({
            id,
            tonnes: (left / surplus) * spent,
            abroad: (left / surplus) * paid,
        })),
        /** Days that each cottager is paid for here and with neighbours, and those without an employer. */
        cottages: needed.map(({ id, days }) => ({
            id,
            here: days * met,
            abroad: (shareOf(days) * earned) / WAGE,
            open: shareOf(days) * open,
        })),
    };
}

const tonnes = (value: number) => value.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const days = (value: number) => Math.round(value / 5) * 5;

/** The same in words, by house, and for the village as a whole under its own id. */
export function worksOf(
    world: World & Pick<Scene, 'id'>,
    deliveries: readonly Delivery[],
    crafts: readonly Craft[]
): Record<string, string[]> {
    const { cottages, needed, open } = labourOf(world, deliveries, crafts);
    const lines = sharesOf(world, crafts).map(({ id, paid, earned }): [string, string[]] => {
        const work = cottages.find(cottage => cottage.id === id);
        const help = helpAt(world, MIDDLING, id);
        const [hires, helps] = [help.paid, help.earned].map(({ here, abroad }) => days((here + abroad) / WAGE));
        return [
            id,
            [
                ...earned.map(
                    pay =>
                        `Bekommt im Jahr etwa ${tonnes(pay.tonnes)} t Korn: ${id === world.manor?.id ? 'Anteil am ' : ''}${pay.craft}. Angenommen.`
                ),
                ...(paid.length === 0
                    ? []
                    : [
                          `Gibt im Jahr ${total(paid) < 0.05 ? 'etwas' : `etwa ${tonnes(total(paid))} t`} Korn ab: ${paid.map(({ craft }) => craft).join(', ')}. Angenommen.`,
                      ]),
                ...(work === undefined || work.here + work.abroad + work.open < 5
                    ? []
                    : [
                          `Braucht dazu rund ${days(work.here + work.abroad + work.open)} Tage Lohnarbeit im Jahr. Im Dorf gibt es davon etwa ${days(work.here)}. Gerechnet.`,
                          ...(work.abroad < 5
                              ? []
                              : [`Bei Nachbarn arbeitet er rund ${days(work.abroad)} Tage. Angenommen.`]),
                          ...(work.open < 5 ? [] : [`Arbeitgeber offen für rund ${days(work.open)} Tage.`]),
                      ]),
                ...(helps ? [`Hilft dazu rund ${helps} Tage für Korn, wo Hände fehlen. Gerechnet.`] : []),
                ...(hires ? [`Bezahlt rund ${hires} Tage Hilfe, weil eigene Hände fehlen. Gerechnet.`] : []),
            ],
        ];
    });
    const village =
        open < 5
            ? []
            : [
                  `Die Kötter brauchen zusammen rund ${days(needed)} Tage Lohnarbeit im Jahr. Für ${days(open)} davon ist der Arbeitgeber noch offen. Er muss außerhalb des Dorfs liegen. Gerechnet.`,
              ];
    return Object.fromEntries([...lines, [world.id, village]]);
}
