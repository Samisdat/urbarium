import { FARMS, MOUNTS, PERSON, WAGE } from '@urbarium/data';
import { LIVESTOCK, PEOPLE } from '@urbarium/scene';

import { tithesIn } from './barn.ts';
import { balancesOf } from './supply.ts';

import type { Barn } from './barn.ts';
import type { Craft, Delivery } from '@urbarium/data';
import type { Part, Scene } from '@urbarium/scene';

export interface World extends Pick<Scene, 'parts' | 'furlongs' | 'homes' | 'manor'> {
    /** One herd for the village, also where no fields are drawn that say who belongs to it. */
    hasCommonHerd?: boolean;
    /** Only where the manor gathers the tithe. */
    barn?: Barn;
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

export const total = (pays: readonly Pay[]) => pays.reduce((sum, { tonnes }) => sum + tonnes, 0);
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
    return homes.map(({ id }) => ({
        id,
        paid: costs.flatMap(({ craft, by }) => {
            const tonnes = by.find(cost => cost.id === id)?.tonnes ?? 0;
            return tonnes === 0 ? [] : [{ craft: craft.name, tonnes }];
        }),
        earned: costs.flatMap(({ craft, holder, by }) => {
            if (holder === undefined) return [];
            const all = 'outside' in craft.pay ? craft.pay.outside : by.reduce((sum, { tonnes }) => sum + tonnes, 0);
            const part = (id === holder ? 1 - craft.rent : 0) + (id === world.manor?.id ? craft.rent : 0);
            return part === 0 ? [] : [{ craft: craft.name, tonnes: all * part }];
        }),
    }));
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
    return {
        houses,
        needed: all,
        open: all * (1 - met),
        /** Tonnes that each employer spends on wages. */
        wages: employers.map(({ id, left }) => ({
            id,
            tonnes: surplus === 0 ? 0 : (left / surplus) * all * met * WAGE,
        })),
        cottages: needed.map(({ id, days }) => ({ id, here: days * met, open: days * (1 - met) })),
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
                ...(work === undefined || work.here + work.open < 5
                    ? []
                    : [
                          `Braucht dazu rund ${days(work.here + work.open)} Tage Lohnarbeit im Jahr. Im Dorf gibt es davon etwa ${days(work.here)}. Gerechnet.`,
                          ...(work.open < 5 ? [] : [`Arbeitgeber offen für rund ${days(work.open)} Tage.`]),
                      ]),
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
