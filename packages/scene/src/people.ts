import { z } from 'zod';

import { id } from './basics.ts';

const sex = z.enum(['mann', 'frau']);
const ROLES = [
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
export type Role = (typeof ROLES)[number];
const TRADES = ['schmied', 'mueller', 'hirte', 'kalkbrenner'] as const;
export type Trade = (typeof TRADES)[number];

const lifeSchema = z.strictObject({
    id,
    name: z.string().min(1),
    sex,
    born: z.number().int(),
    /** Ids of father and mother, if they are known here. */
    parents: z.array(id).default([]),
});
/** Somebody who grew up here and left, maybe to another farm of the village, where the same id lives now. */
export type Life = z.infer<typeof lifeSchema>;

const residentSchema = lifeSchema.extend({
    role: z.enum(ROLES),
    spouse: id.optional(),
    /** Brother or sister on another farm. */
    sibling: id.optional(),
    godparent: id.optional(),
    /** The village somebody came from. */
    origin: z.string().min(1).optional(),
    /** Keys of everyday.json. */
    treasure: id,
    joy: id,
    worry: id,
});
export type Resident = z.infer<typeof residentSchema>;

const deadSchema = lifeSchema.extend({ died: z.number().int() });
export type Dead = z.infer<typeof deadSchema>;

export const householdSchema = z.strictObject({
    /** The part of the scene where they live. */
    id,
    byname: z.string().min(1).optional(),
    trade: z.enum(TRADES).optional(),
    married: z.number().int().optional(),
    residents: z.array(residentSchema).min(1),
    away: z.array(lifeSchema),
    dead: z.array(deadSchema),
});
/** Invented people, drawn once by the script people.ts and only read from then on (ADR 0039). */
export type Household = z.infer<typeof householdSchema>;

const customSchema = z.strictObject({
    id,
    /** With words like {er} or {sein} that change with man and woman. */
    text: z.string().min(1),
    ages: z.tuple([z.number(), z.number()]),
    sex: sex.optional(),
    ranks: z.array(z.string()).optional(),
    roles: z.array(z.enum(ROLES)).optional(),
    /** Without any it is an assumption of our own. */
    sources: z.array(id).default([]),
});
export type Custom = z.infer<typeof customSchema>;
export const everydaySchema = z.strictObject({
    treasures: z.array(customSchema),
    joys: z.array(customSchema),
    worries: z.array(customSchema),
});
/** What people owned, liked and feared. */
export type Everyday = z.infer<typeof everydaySchema>;

const nameSchema = z.strictObject({ name: z.string(), late: z.number(), early: z.number() });
export const namesSchema = z.strictObject({
    source: id,
    men: z.array(nameSchema),
    women: z.array(nameSchema),
    /** First names that a source already ties to the village. Nobody invented gets one (ADR 0039). */
    taken: z.array(z.strictObject({ name: z.string(), who: z.string() })),
});
export type Names = z.infer<typeof namesSchema>;
