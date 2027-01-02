import { z } from 'zod';

import { id, TRADES } from './basics.ts';
import { ROLES, sexSchema, taleSchema, touchSchema } from './character.ts';

export type Role = (typeof ROLES)[number];
export type Trade = (typeof TRADES)[number];

const lifeSchema = z.strictObject({
    id,
    name: z.string().min(1),
    sex: sexSchema,
    born: z.number().int(),
    /** Ids of father and mother, if they are known here. */
    parents: z.array(id).default([]),
    /** Serves in a town and does not come back to another farm. Only for children who left. */
    inTown: z.literal(true).optional(),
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
    /** Rolled by the script people.ts from the tables in data/characters. Delete both to roll again. */
    traits: z.array(id).default([]),
    tales: z.array(taleSchema).default([]),
    /** Rolled by the same script on its own. Missing means not rolled yet. */
    event: touchSchema.optional(),
});
export type Resident = z.infer<typeof residentSchema>;

const deadSchema = lifeSchema.extend({ died: z.number().int() });
export type Dead = z.infer<typeof deadSchema>;

export const householdSchema = z.strictObject({
    /** The part of the scene where they live. */
    id,
    byname: z.string().min(1).optional(),
    trade: z.enum(TRADES).optional(),
    /** The family itself, not its servants. */
    estate: z.literal('ritter').optional(),
    married: z.number().int().optional(),
    residents: z.array(residentSchema).min(1),
    away: z.array(lifeSchema),
    dead: z.array(deadSchema),
});
/** Invented people, drawn once by the script people.ts and only read from then on (ADR 0039). */
export type Household = z.infer<typeof householdSchema>;

const nameSchema = z.strictObject({ name: z.string(), late: z.number(), early: z.number() });
export const namesSchema = z.strictObject({
    source: id,
    men: z.array(nameSchema),
    women: z.array(nameSchema),
    /** First names that a source already ties to a village, or to all of them. Nobody invented gets one (ADR 0039). */
    taken: z.array(z.strictObject({ name: z.string(), who: z.string(), village: id.optional() })),
});
export type Names = z.infer<typeof namesSchema>;

/** The same names, but only those of this village are taken. */
export const namesFor = (names: Names, village: string): Names => ({
    ...names,
    taken: names.taken.filter(entry => entry.village === undefined || entry.village === village),
});
