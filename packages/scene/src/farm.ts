import { roomAmong } from './rules.ts';
import { placer } from './shape.ts';
import { TEMPLATES } from './templates.ts';
import { thingSchema } from './thing.ts';

import type { Item } from './templates.ts';
import type { Part, Site, Thing } from './thing.ts';

/** A stream of numbers that depends on nothing but a name, so a new neighbour changes nobody (ADR 0038). */
function lotOf(name: string): () => number {
    let state = 2_166_136_261;
    for (const letter of name) state = Math.imul(state ^ (letter.codePointAt(0) ?? 0), 16_777_619);
    return () => {
        state = (state + 0x6d_2b_79_f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
    };
}

const round = (value: number) => Math.round(value * 10) / 10;
/** Things that may stand a little to the side if their first spot is taken. */
const TRIES = 14;

interface Drawing {
    site: Site;
    lot: () => number;
    /** Metres that a thing may stray from its spot. */
    stray: number;
}

function toThing(item: Item, id: string, { site, lot, stray }: Drawing): Thing {
    const place = placer(site.at, site.angle, site.mirror);
    const at = ([u, v]: readonly [number, number], shift = 0): [number, number] => {
        const [x, y] = place(u + (lot() - 0.5) * 2 * shift, v + (lot() - 0.5) * 2 * shift);
        return [round(x), round(y)];
    };
    const base = { id, kind: item.kind, origin: 'ergaenzt' as const };
    if ('line' in item) {
        return { ...base, line: item.line.map(spot => at(spot)), width: item.width, height: item.height };
    }
    const { at: spot, turn = 0, ...rest } = item;
    const direction = turn === 'any' ? lot() * 360 : site.angle + (site.mirror ? -turn : turn);
    const spread = stray + (item.stray ?? 0);
    const { stray: _, chance: _c, count: _n, fixed: _f, ...shape } = rest;
    return thingSchema.parse({
        ...base,
        ...shape,
        at: at(spot, spread),
        angle: round(((direction % 360) + 360) % 360),
    });
}

export interface Drawn {
    part: Part;
    /** What found no room. It is left out and never squeezed in (step 19). */
    left: string[];
}

/** Draws one farm by lot. `around` is what already stands there and never makes way. */
export function drawFarm(site: Site, landscape: string, around: readonly Thing[]): Drawn {
    const lot = lotOf(site.id);
    const room = roomAmong(around);
    const things: Thing[] = [];
    const left: string[] = [];
    const counts = new Map<string, number>();

    const access: Thing = {
        id: 'zugang',
        kind: 'zugang',
        origin: 'ergaenzt',
        line: site.access,
        width: site.rank === 'koetter' ? 1.2 : 2,
    };
    things.push(access);
    room.add(access);

    const place = (item: Item) => {
        const count = (counts.get(item.kind) ?? 0) + 1;
        const id = `${item.kind}-${count}`;
        for (let attempt = 0; attempt < TRIES; attempt++) {
            const thing = toThing(item, id, { site, lot, stray: item.fixed === true ? 0 : attempt * 0.35 });
            if (!room.fits(thing)) continue;
            counts.set(item.kind, count);
            things.push(thing);
            room.add(thing);
            return;
        }
        left.push(item.kind);
    };
    const { fence, items } = TEMPLATES[site.rank];
    for (const item of [...(site.fenced ? fence : []), ...items]) {
        // Every item takes its turn in the lot, so leaving one out does not change the next.
        const isWanted = lot() < (item.chance ?? 1);
        for (let index = 0; index < (item.count ?? 1); index++) if (isWanted) place(item);
    }
    const { id, name, rank, team, reason } = site;
    return { part: { id, name, kind: 'hof', by: 'los', rank, landscape, reason, ...(team && { team }), things }, left };
}
