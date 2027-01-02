import ranks from '../../../data/ranks.json' with { type: 'json' };
import { lotOf } from './lot.ts';
import { roomAmong } from './rules.ts';
import { placer } from './shape.ts';

import type { Box, Herd, Part, Position, Rank, Round, Thing } from './thing.ts';

type Beast = Herd['kind'];

const beastsOf = ({ stock }: (typeof ranks)['bauer']): Record<Beast, number> => ({
    rind: stock.count.rind,
    schwein: stock.count.schwein,
    schaf: stock.count.schaf,
});
/** Animals of a farm of each rank, the middle of what step 18 says. Every second cottager has a cow. */
export const LIVESTOCK: Record<Rank, Record<Beast, number>> = {
    koetter: beastsOf(ranks.koetter),
    bauer: beastsOf(ranks.bauer),
    'grosser-bauer': beastsOf(ranks['grosser-bauer']),
    fronhof: beastsOf(ranks.fronhof),
};

/** Length and width, height, and metres between two of them. */
const BODY: Record<Beast, { size: [number, number]; height: number; apart: number }> = {
    rind: { size: [1.8, 0.65], height: 1.05, apart: 4.5 },
    schaf: { size: [1, 0.4], height: 0.62, apart: 1.5 },
    schwein: { size: [1.1, 0.42], height: 0.7, apart: 2.2 },
};
const TRIES = 400;
const round = (value: number) => Math.round(value * 10) / 10;

/** What the farms own, without what stands in their yards. A farm that works alone keeps its animals to itself. */
export function headsOf(parts: readonly Part[], beast: Beast, alone: readonly string[]): number {
    const farms = parts.filter(({ id, kind }) => (kind === 'hof' || kind === 'pfarrhof') && !alone.includes(id));
    const heads = farms.reduce((sum, { rank = 'bauer', things }) => {
        const owned = LIVESTOCK[rank][beast];
        return sum + owned - Math.min(owned, things.filter(({ kind }) => kind === beast).length);
    }, 0);
    return Math.round(heads);
}

/** Draws a herd by lot: denser in the middle, most of them walking the same way, the herdsman at the edge. */
export function drawHerd(herd: Herd, heads: number, around: readonly Thing[]): Part {
    const { id, name, kind, at, reach, heading, season, reason } = herd;
    const lot = lotOf(id);
    const room = roomAmong(around);
    const place = placer(at, heading);
    const { size, height, apart } = BODY[kind];
    const spots: Position[] = [];
    const things: Thing[] = [];
    const spotAt = (out: number): Position => {
        const turn = lot() * 2 * Math.PI;
        const [x, y] = place(out * reach[0] * Math.cos(turn), out * reach[1] * Math.sin(turn));
        return [round(x), round(y)];
    };
    const common = { origin: 'ergaenzt' as const, season };
    for (let attempt = 0; attempt < heads * TRIES && things.length < heads; attempt++) {
        const spot = spotAt(lot() ** 0.7);
        if (spots.some(([x, y]) => Math.hypot(x - spot[0], y - spot[1]) < apart)) continue;
        const angle = (((heading + (lot() + lot() - 1) * 110) % 360) + 360) % 360;
        const grown = 0.85 + lot() * 0.2;
        const beast: Box = {
            ...common,
            id: `${kind}-${things.length + 1}`,
            kind,
            at: spot,
            angle: Math.round(angle),
            size: [round(size[0] * grown), size[1]],
            height,
        };
        if (!room.fits(beast)) continue;
        spots.push(spot);
        things.push(beast);
    }
    if (things.length < heads) throw new Error(`${id}: nur Platz für ${things.length} von ${heads} Tieren`);
    for (let attempt = 0; attempt < TRIES; attempt++) {
        const herdsman: Round = { ...common, id: 'hirte', kind: 'hirte', at: spotAt(1.15), radius: 0.35, height: 1.6 };
        if (!room.fits(herdsman)) continue;
        things.push(herdsman);
        break;
    }
    return { id, name, kind: 'herde', by: 'los', reason: `${heads} Tiere. ${reason}`, things };
}
