import { z } from 'zod';

import { id } from './basics.ts';

export const sexSchema = z.enum(['mann', 'frau']);
export const ROLES = [
    'mann',
    'frau',
    'kind',
    'alt',
    'knecht',
    'magd',
    'pfarrer',
    'vikar',
    'gloeckner',
    'haushaelterin',
] as const;

const whomSchema = z.strictObject({
    ages: z.tuple([z.number(), z.number()]),
    sex: sexSchema.optional(),
    ranks: z.array(z.string()).optional(),
    roles: z.array(z.enum(ROLES)).optional(),
});
/** Whom a sentence can be about. */
export type Whom = z.infer<typeof whomSchema>;

const textSchema = whomSchema.extend({
    /** Stays, because the lives refer to it. */
    id: z.string().length(1),
    /** With words like {er} or {sein} that change with man and woman, {wer} for somebody else and {gatte} for husband or wife. */
    text: z.string().min(1),
    needs: z.enum(['herkunft', 'geschwister', 'juengere', 'kinder-im-haus']).optional(),
    /** Somebody from another house takes part. */
    other: whomSchema.extend({ gap: z.number().optional() }).optional(),
    /** What the card of the other one says about it. */
    echo: z.string().min(1).optional(),
    /** Without any it is an assumption of our own. */
    sources: z.array(id).default([]),
});
export type TopicText = z.infer<typeof textSchema>;

const topicSchema = z.strictObject({
    id,
    title: z.string().min(1),
    area: z.string().min(1),
    tone: z.enum(['hell', 'dunkel']),
    /** Percent, rolled once for everybody whom one of the sentences suits. Our own estimate. */
    chance: z.number().positive().max(100),
    /** Topics that contradict this one, also between husband and wife. */
    against: z.array(id).default([]),
    texts: z.array(textSchema).min(1),
});
export type Topic = z.infer<typeof topicSchema>;

const traitSchema = whomSchema.extend({
    /** The number on the hundred-sided die. */
    roll: z.number().int().min(1).max(100),
    id,
    name: z.string().min(1),
    /** One way to say it for everybody who may have it in a village. */
    texts: z.array(z.string().min(1)).min(2),
    /** Topics that become three times as likely, or a third. */
    more: z.array(id).default([]),
    less: z.array(id).default([]),
    /** Traits nobody has together with this one. */
    against: z.array(id).default([]),
});
export type Trait = z.infer<typeof traitSchema>;

export const topicsSchema = z.array(topicSchema).length(100);
export const traitsSchema = z.array(traitSchema).length(100);
/** The tables to roll on when somebody is made up (ADR 0048). */
export interface Characters {
    topics: Topic[];
    traits: Trait[];
}

export const taleSchema = z.strictObject({ topic: id, text: z.string().length(1), other: id.optional() });
/** What was rolled for somebody. Noted once, also if it is about two people (ADR 0030). */
export type Tale = z.infer<typeof taleSchema>;
