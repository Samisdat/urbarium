import matter from 'gray-matter';
import { z } from 'zod';

import { readMentions } from './mention.ts';
import { withPrecision } from './precision.ts';
import { precisionSchema, roadMentionSchema, text } from './schema.ts';
import { splitSections } from './sections.ts';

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
