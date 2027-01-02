import matter from 'gray-matter';
import { z } from 'zod';

import { surplusOf } from './economy.ts';
import { linkSchema } from './projection.ts';
import { id, text } from './words.ts';

import type { ReadAll } from './society.ts';

const count = z.number().int().positive().optional();

/** A settlement whose farms no source counts. It is not on the map. */
const settlementSchema = linkSchema.extend({
    settlement: text,
    /** Whose farms they are, if that is why they give. */
    lord: id.optional(),
    farms: z.strictObject({ bauer: count, 'grosser-bauer': count }),
});

const deliverySchema = z.strictObject({
    name: text,
    good: z.enum(['korn']),
    /** In a middling year. */
    tonnes: z.number().positive(),
    from: z.union([z.strictObject({ place: id }), settlementSchema]),
    /** A place, a lord or a family. */
    to: id,
    /** That there was such a delivery at all. */
    occurrence: linkSchema.refine(({ sources }) => sources.length > 0, 'das Vorkommen braucht eine Quelle'),
    amount: linkSchema,
});

/** Grain that somebody owes somebody else, where no source gives the amount. What a source gives is a due of its place. */
export type Delivery = z.infer<typeof deliverySchema> & { id: string };

const RANKS = ['bauer', 'grosser-bauer'] as const;

/** Nobody can give more than he has left: the farms behind a delivery need it as a surplus (step 20). */
function parseDelivery(id: string, markdown: string): Delivery {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    const delivery = { id, ...deliverySchema.parse(data) };
    if ('farms' in delivery.from) {
        const { farms, settlement } = delivery.from;
        const surplus = RANKS.reduce((sum, rank) => sum + (farms[rank] ?? 0) * surplusOf(rank), 0);
        if (surplus < delivery.tonnes) {
            throw new Error(`${settlement} hat nur ${surplus.toFixed(1)} t übrig und soll ${delivery.tonnes} t geben`);
        }
    }
    return delivery;
}

interface Known {
    readAll: ReadAll;
    placeExists: (id: string) => boolean;
    lords: Record<string, unknown>;
    families: readonly { id: string }[];
}

export function readDeliveries({ readAll, placeExists, lords, families }: Known) {
    const isKnown = (to: string) =>
        placeExists(to) || Object.hasOwn(lords, to) || families.some(family => family.id === to);
    const deliveries = readAll('deliveries', '.md', parseDelivery);
    const errors = deliveries.flatMap(({ id: delivery, from, to }) => [
        ...('lord' in from && from.lord !== undefined && !Object.hasOwn(lords, from.lord)
            ? [`deliveries/${delivery}: Grundherrn „${from.lord}“ gibt es nicht`]
            : []),
        ...('place' in from && !placeExists(from.place)
            ? [`deliveries/${delivery}: Ort „${from.place}“ gibt es nicht`]
            : []),
        ...(isKnown(to) ? [] : [`deliveries/${delivery}: Empfänger „${to}“ ist weder Ort noch Grundherr noch Familie`]),
    ]);
    const references = deliveries.flatMap(({ id: delivery, from, occurrence, amount }) =>
        [occurrence, amount, ...('sources' in from ? [from] : [])].flatMap(({ sources }) =>
            sources.map(source => ({ id: `deliveries/${delivery}`, source }))
        )
    );
    return { deliveries, errors, references };
}
