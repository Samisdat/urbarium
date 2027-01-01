import matter from 'gray-matter';
import { z } from 'zod';

import { linkSchema } from './projection.ts';
import { id, text } from './words.ts';

import type { ReadAll } from './society.ts';

const marks = z.number().positive();

const costSchema = linkSchema.extend({
    name: text,
    marks,
    /** How long it lasts. What is used up within a year has 1. */
    years: z.number().positive(),
});

const purseSchema = z.strictObject({
    name: text,
    family: id,
    income: z.strictObject({
        name: text,
        /** Marks of silver a year. */
        marks,
        /** The lord who pays. */
        from: id,
        /** That families like this one got such an income at all. */
        occurrence: linkSchema.refine(({ sources }) => sources.length > 0, 'das Vorkommen braucht eine Quelle'),
        amount: linkSchema,
    }),
    costs: z.array(costSchema).min(1),
});

/** The money of a family of knights: what it gets in a year and what its horses and arms cost (step 20). */
export type Purse = z.infer<typeof purseSchema> & { id: string };

/** Marks that the family has to put by every year, so it can pay when something wears out. */
export const spentOf = ({ costs }: Pick<Purse, 'costs'>): number =>
    costs.reduce((sum, { marks: price, years }) => sum + price / years, 0);

/** Nobody can spend more than he gets, or he would live on debts for ever. */
function parsePurse(id: string, markdown: string): Purse {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    const purse = { id, ...purseSchema.parse(data) };
    const spent = spentOf(purse);
    if (spent > purse.income.marks) {
        throw new Error(`${purse.name}: ${spent.toFixed(1)} Mark Ausgaben bei ${purse.income.marks} Mark Einkommen`);
    }
    return purse;
}

interface Known {
    readAll: ReadAll;
    lords: Record<string, unknown>;
    families: readonly { id: string }[];
}

export function readPurses({ readAll, lords, families }: Known) {
    const purses = readAll('purses', '.md', parsePurse);
    const errors = purses.flatMap(({ id: purse, family, income }) => [
        ...(families.some(known => known.id === family) ? [] : [`purses/${purse}: Familie „${family}“ gibt es nicht`]),
        ...(Object.hasOwn(lords, income.from) ? [] : [`purses/${purse}: Grundherr „${income.from}“ gibt es nicht`]),
    ]);
    const references = purses.flatMap(({ id: purse, income, costs }) =>
        [income.occurrence, income.amount, ...costs].flatMap(({ sources }) =>
            sources.map(source => ({ id: `purses/${purse}`, source }))
        )
    );
    return { purses, errors, references };
}
