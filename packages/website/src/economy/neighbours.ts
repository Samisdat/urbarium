import { WAGE } from '@urbarium/data';

import { labourOf, sharesOf, total } from '../scene/labour.ts';
import { forHarvests, HARVESTS } from './book.ts';

import type { Good, Harvest, Link } from './book.ts';
import type { Hamlet, Records } from './ledger.ts';
import type { Craft } from '@urbarium/data';
import type { Position } from '@urbarium/scene';

/** A village with the place where its people set out. */
export interface Settled {
    id: string;
    at: Position;
    scene: Hamlet;
}

/** Ways are longer than the straight line, and somebody walks four kilometres in an hour. Both assumed (ADR 0052). */
const DETOUR = 1.25;
const METRES_A_MINUTE = 4000 / 60;
/** Minutes one way: with a sack to the mill or with a horse to the smith, and every morning to work. */
const TO_CRAFT = 120;
export const TO_WORK = 60;

export const minutesBetween = ([x, y]: Position, [east, north]: Position) =>
    (Math.hypot(x - east, y - north) * DETOUR) / METRES_A_MINUTE;

interface Pair {
    from: Settled;
    to: Settled;
    minutes: number;
}

/** All pairs that are close enough, the nearest first. */
const pairsOf = (villages: readonly Settled[], most: number): Pair[] =>
    villages
        .flatMap(from => villages.map(to => ({ from, to, minutes: minutesBetween(from.at, to.at) })))
        .filter(({ from, to, minutes }) => from !== to && minutes <= most)
        .toSorted((a, b) => a.minutes - b.minutes);

interface Order extends Pair {
    craft: Craft;
    tonnes: number;
}

const has = ({ scene }: Settled, { trade }: Craft) => scene.homes.some(home => home.trade === trade);
/** A herd stays at home, and lime goes to whoever builds. */
const travels = ({ pay }: Craft) => 'share' in pay || 'perHorse' in pay;

/** Everybody without a mill or a smith goes to the nearest one. */
function ordersOf(villages: readonly Settled[], crafts: readonly Craft[]): Order[] {
    const pairs = pairsOf(villages, TO_CRAFT);
    return crafts.filter(travels).flatMap(craft =>
        villages.flatMap(from => {
            const pair = has(from, craft)
                ? undefined
                : pairs.find(candidate => candidate.from === from && has(candidate.to, craft));
            if (pair === undefined) return [];
            return [{ ...pair, craft, tonnes: total(sharesOf(from.scene, [craft]).flatMap(({ paid }) => paid)) }];
        })
    );
}

interface Job extends Pair {
    tonnes: number;
}

/** Cottagers without enough work look for it with the nearest farms that can still pay. */
function jobsOf(villages: readonly Settled[], { deliveries, crafts }: Records, grains: number): Job[] {
    const state = new Map(
        villages.map(({ id, scene }) => {
            const { open, spare } = labourOf(scene, deliveries, crafts, grains);
            return [id, { wanted: open * WAGE, spare }];
        })
    );
    return pairsOf(villages, TO_WORK).flatMap(pair => {
        const [seeker, employer] = [state.get(pair.from.id), state.get(pair.to.id)];
        if (seeker === undefined || employer === undefined) return [];
        const tonnes = Math.min(seeker.wanted, employer.spare);
        // Nobody walks for an hour because of a single day.
        if (tonnes < WAGE) return [];
        seeker.wanted -= tonnes;
        employer.spare -= tonnes;
        return [{ ...pair, tonnes }];
    });
}

/** What goes on between villages, seen from one of them. */
function linksOf(id: string, orders: readonly Order[], jobs: Record<Harvest, readonly Job[]>): Link[] {
    const own = <T extends Pair>(entries: readonly T[]) =>
        entries.flatMap(entry => {
            const isOut = entry.from.id === id;
            if (!isOut && entry.to.id !== id) return [];
            return [{ entry, isOut, village: (isOut ? entry.to : entry.from).scene.name, minutes: entry.minutes }];
        });
    const crafts = own(orders).map(({ entry, ...link }) => ({
        ...link,
        good: 'korn' as Good,
        what: entry.craft.name,
        amount: forHarvests(() => entry.tonnes),
    }));
    const all = Object.values(jobs).flat();
    const workers = own(
        all.filter((job, index) => all.findIndex(({ from, to }) => from === job.from && to === job.to) === index)
    );
    return [
        ...crafts,
        ...workers.map(({ entry, ...link }) => ({
            ...link,
            good: 'arbeit' as Good,
            what: 'Tagelöhner',
            amount: forHarvests(
                (_, harvest) =>
                    total(jobs[harvest].filter(({ from, to }) => from === entry.from && to === entry.to)) / WAGE
            ),
        })),
    ];
}

/** Connects all villages by one rule, so a new one changes its neighbours without anybody saying so (ADR 0052). */
export function connect(villages: readonly Settled[], records: Records): (Settled & { links: Link[] })[] {
    const orders = ordersOf(villages, records.crafts);
    const supplied = villages.map(village => ({
        ...village,
        scene: {
            ...village.scene,
            orders: orders
                .filter(({ to }) => to === village)
                .map(({ craft, tonnes }) => ({ trade: craft.trade, tonnes })),
        },
    }));
    const jobs = forHarvests(grains => jobsOf(supplied, records, grains));
    return supplied.map(village => ({
        ...village,
        scene: {
            ...village.scene,
            abroad: Object.fromEntries(
                HARVESTS.map(({ id, grains }) => [
                    grains,
                    {
                        paid: total(jobs[id].filter(({ to }) => to.id === village.id)),
                        earned: total(jobs[id].filter(({ from }) => from.id === village.id)),
                    },
                ])
            ),
        },
        links: linksOf(village.id, orders, jobs),
    }));
}
