import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

import { linkSchema } from './projection.ts';
import { id, text } from './words.ts';

const amount = z.number().positive();
const share = z.number().gt(0).lt(1);
const count = z.number().min(0);

/** Every number of the model says what it rests on, and since when Bastian agrees, if he was asked (ADR 0054). */
const why = linkSchema.extend({ basis: z.enum(['regel', 'annahme']), accepted: z.iso.date().optional() });

const goodsSchema = z.record(
    id,
    z.strictObject({
        name: text,
        unit: z.enum(['kg', 'Stück', 'Pfennig', 'Tag']),
        kind: id.optional(),
        price: z.strictObject({ amount, why }).optional(),
    })
);
type Goods = z.infer<typeof goodsSchema>;

/** Kilograms, pieces, pence or days of goods, by their key in goods.json. */
const goodsOf = (goods: Goods) =>
    z.record(
        z.string().refine(key => Object.hasOwn(goods, key), 'steht nicht in goods.json'),
        amount
    );

const needsSchema = (goods: Goods) =>
    z.record(
        id,
        z.union([
            z.strictObject({ name: text, per: z.literal('Jahr'), uses: goodsOf(goods), why }),
            z.strictObject({ name: text, share, why }),
        ])
    );

const month = z.number().int().min(1).max(12);
/** Work that is counted in days, or of which only the months are known. */
const workSchema = (goods: Goods) =>
    z
        .strictObject({
            name: text,
            /** For the calendar, where the name is too long. */
            short: text.optional(),
            days: z
                .strictObject({
                    amount,
                    per: z.enum([
                        'Hektar Acker',
                        'Haushalt mit sechs Menschen',
                        'Hektar Wiese',
                        'Tonne Holz',
                        'Kilogramm Flachs',
                    ]),
                    why,
                })
                .optional(),
            /** What goes in and comes out of it, as far as the model knows. */
            recipe: z
                .strictObject({ per: text, in: goodsOf(goods).optional(), out: goodsOf(goods).optional(), why })
                .optional(),
            /** First and last month. A span may run over the turn of the year. */
            season: z.strictObject({ months: z.array(z.tuple([month, month])).min(1), why }).optional(),
        })
        .refine(({ days, season }) => days !== undefined || season !== undefined, 'braucht Tage oder Monate');

const activitiesSchema = (goods: Goods) =>
    z
        .object({
            ackerbau: z.strictObject({
                name: text,
                per: text,
                in: goodsOf(goods),
                /** How many grains one seed brings. */
                grains: z
                    .strictObject({ schlecht: amount, mittel: amount, gut: amount })
                    .refine(
                        ({ schlecht, mittel, gut }) => schlecht < mittel && mittel < gut,
                        'ein gutes Jahr bringt mehr'
                    ),
                /** How many of the fields bear grain in one year. */
                fields: z
                    .strictObject({ sown: amount, of: amount })
                    .refine(({ sown, of }) => sown <= of, 'mehr Felder, als es gibt'),
                why,
            }),
        })
        .catchall(workSchema(goods));

/** What an animal gives in a year or when it is slaughtered, and what it eats in winter. Kilograms and pence. */
const animalsSchema = (goods: Goods) =>
    z.record(
        id,
        z.strictObject({
            name: text,
            meat: amount.optional(),
            price: amount.optional(),
            /** Until it is grown. No more than one in so many can go each year, if the herd is to last. */
            years: amount.optional(),
            /** The share of the animals that is milked. */
            milking: share.optional(),
            gives: goodsOf(goods).optional(),
            winter: goodsOf(goods).optional(),
            why,
        })
    );

const farmSchema = z.strictObject({
    name: text,
    people: z.strictObject({ count: amount, why }),
    land: z.strictObject({ hectares: amount, why }),
    wood: z.strictObject({ tonnes: amount, why }),
    stock: z.strictObject({ count: z.strictObject({ pferd: count, rind: count, schwein: count, schaf: count }), why }),
});
const ranksSchema = z.strictObject({
    koetter: farmSchema,
    bauer: farmSchema,
    'grosser-bauer': farmSchema,
    fronhof: farmSchema,
    pfarrhof: farmSchema.pick({ name: true, people: true, wood: true }),
    rittersitz: farmSchema
        .pick({ name: true, people: true, wood: true })
        .extend({ stock: z.strictObject({ count: z.strictObject({ streitross: count, pferd: count }), why }) }),
});

const customsSchema = z.record(id, z.strictObject({ name: text, value: amount, unit: text, why }));

/** The reasons anywhere below an entry. */
const reasonsIn = (value: unknown): z.infer<typeof why>[] => {
    if (typeof value !== 'object' || value === null) return [];
    return Object.entries(value).flatMap(([key, child]) => (key === 'why' ? [why.parse(child)] : reasonsIn(child)));
};

/**
 * Checks the numbers that everything else is computed from. The code imports these files itself, because the browser
 * computes too and cannot read a folder.
 */
export function readModel(root: string) {
    const errors: string[] = [];
    const references: { id: string; source: string }[] = [];
    const read = <T>(name: string, schema: z.ZodType<T>): T | undefined => {
        const file = join(root, `${name}.json`);
        if (!existsSync(file)) return;
        try {
            const entries = schema.parse(JSON.parse(readFileSync(file, 'utf8')));
            references.push(
                ...reasonsIn(entries).flatMap(({ sources }) => sources.map(source => ({ id: `${name}.json`, source })))
            );
            return entries;
        } catch (error) {
            errors.push(`${name}.json: ${error instanceof Error ? error.message : String(error)}`);
            return;
        }
    };
    const goods = read('goods', goodsSchema) ?? {};
    for (const [good, { kind }] of Object.entries(goods)) {
        if (kind !== undefined && !Object.hasOwn(goods, kind))
            errors.push(`goods.json: ${good} ist eine Art von „${kind}“, das fehlt`);
    }
    read('needs', needsSchema(goods));
    read('activities', activitiesSchema(goods));
    read('animals', animalsSchema(goods));
    read('ranks', ranksSchema);
    read('customs', customsSchema);
    return { errors, references };
}
