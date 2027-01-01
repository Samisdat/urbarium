import matter from 'gray-matter';
import { z } from 'zod';

import { linkSchema } from './projection.ts';
import { text } from './words.ts';

import type { ReadAll } from './society.ts';

const kilograms = z.number().positive();

const craftSchema = z.strictObject({
    name: text,
    /** Who does it, as the trades in the scenes call him. */
    trade: z.enum(['schmied', 'mueller', 'kalkbrenner', 'hirte']),
    pay: z.union([
        /** A part of the grain that people eat, kept at the mill. */
        z.strictObject({ share: z.number().positive().max(0.25) }),
        /** Kilograms of grain a year for each animal in a herd. */
        z.strictObject({ perHead: z.strictObject({ rind: kilograms, schwein: kilograms, schaf: kilograms }) }),
        /** Kilograms of grain a year for each horse, with the ploughshare it draws. */
        z.strictObject({ perHorse: kilograms }),
        /** Tonnes of grain a year from somebody who does not live in the village. */
        z.strictObject({ outside: z.number().positive(), by: text }),
    ]),
    /** The part of the pay that goes to the manor, because the workshop is its own. */
    rent: z.number().min(0).max(1).default(0),
    /** Days a year that the work takes, or kilograms of pay for one day, where more customers mean more days. */
    days: z.union([z.number().int().positive(), z.strictObject({ perDay: kilograms })]),
    occurrence: linkSchema.refine(({ sources }) => sources.length > 0, 'das Vorkommen braucht eine Quelle'),
    amount: linkSchema,
});

/** What a craft earns in grain and who pays for it (step 20). */
export type Craft = z.infer<typeof craftSchema> & { id: string };

function parseCraft(id: string, markdown: string): Craft {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    return { id, ...craftSchema.parse(data) };
}

export function readCrafts(readAll: ReadAll) {
    const crafts = readAll('crafts', '.md', parseCraft);
    const twice = crafts.filter(({ trade }, index) => crafts.findIndex(other => other.trade === trade) !== index);
    return {
        crafts,
        errors: twice.map(({ id: craft, trade }) => `crafts/${craft}: „${trade}“ hat schon einen Lohn`),
        references: crafts.flatMap(({ id: craft, occurrence, amount }) =>
            [occurrence, amount].flatMap(({ sources }) => sources.map(source => ({ id: `crafts/${craft}`, source })))
        ),
    };
}
