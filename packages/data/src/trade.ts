import matter from 'gray-matter';
import { z } from 'zod';

import { readMentions } from './mention.ts';
import { withPrecision } from './precision.ts';
import { precisionSchema, roadMentionSchema } from './schema.ts';
import { splitSections } from './sections.ts';
import { id as idSchema, text } from './words.ts';

import type { Mention } from './mention.ts';

/** Something a source says about trade, without a route: sources hardly ever name one (ADR 0028). */
const tradeHeadSchema = z
    .strictObject({
        name: text,
        /** Goods or merchants that were really there, or a rule that only says what was allowed. */
        kind: z.enum(['geschaeft', 'recht']),
        /** Towns the merchants came from, as plain names, because most lie outside the square. */
        merchants: z.array(text),
        goods: z.array(text),
        /** Where the source sees the goods or where the rule applies. */
        seenAt: text.optional(),
        /** Seen from `seenAt`, and only if the source says so. */
        direction: z.enum(['einfuhr', 'ausfuhr']).optional(),
        /** Places on the map whose card shows it. The others are only names. */
        places: z.array(idSchema).default([]),
        precision: precisionSchema,
    })
    .refine(
        ({ kind, merchants }) => kind === 'recht' || merchants.length > 0,
        'ein „geschaeft“ braucht unter „merchants“ mindestens einen Ort'
    )
    .refine(
        ({ direction, seenAt }) => direction === undefined || seenAt !== undefined,
        '„direction“ braucht „seenAt“, sonst ist unklar, von wo aus gesehen'
    );

/** What sources say about trade: who, what and where, but never the way in between (ADR 0028). */
export interface Trade extends Omit<z.infer<typeof tradeHeadSchema>, 'precision'> {
    id: string;
    mentions: Mention[];
}

export function parseTrade(id: string, markdown: string, isVerified: (section: string) => boolean): Trade {
    const { data, content } = matter(markdown);
    const { precision, ...head } = tradeHeadSchema.parse(data);
    const sections = splitSections(content);
    const mentions = withPrecision(readMentions(sections, isVerified), precision);
    for (const { fields } of sections) roadMentionSchema.parse(fields);
    return { id, ...head, mentions };
}

/** One error for every place that a trade entry wants to be shown at and that has no file. A place may be missing in the year of the map. */
export const unknownPlaces = (trade: readonly Trade[], placeExists: (id: string) => boolean): string[] =>
    trade.flatMap(entry =>
        entry.places.filter(wanted => !placeExists(wanted)).map(wanted => `${entry.id}: Ort „${wanted}“ gibt es nicht`)
    );
