import { z } from 'zod';

import { id, mentionTitle, text } from './words.ts';

import type { Mention } from './mention.ts';

/** What people paid in. "korn" is grain of a kind that the source leaves open. */
const goodSchema = z.enum([
    'geld',
    'roggen',
    'gerste',
    'hafer',
    'korn',
    'gerstenmalz',
    'hafermalz',
    'malz',
    'gruetze',
    'huhn',
    'ei',
    'kuh',
    'kaese',
    'schaf',
    'lamm',
    'schwein',
    'mastschwein',
    'eber',
    'fisch',
    'lachs',
    'honig',
    'flachs',
    'schuessel',
    'zehnt',
]);

/**
 * Animals and dishes are counted and need none. "brau" is the malt for brewing once, "pfennigwert" is as much as a
 * penny buys, and "stueck" is a piece of something larger.
 */
const unitSchema = z.enum([
    'schilling',
    'pfennig',
    'pfennigwert',
    'malter',
    'scheffel',
    'sester',
    'brau',
    'scheune',
    'krug',
    'buendel',
    'stueck',
]);

const amounts = { good: goodSchema, amount: z.number().positive().optional(), unit: unitSchema.optional() };
const isCoin = (unit: string | undefined) => unit === 'schilling' || unit === 'pfennig';
const fitsUnit = ({ good, amount, unit }: { good: string; amount?: number | undefined; unit?: string | undefined }) =>
    (unit === undefined || amount !== undefined) &&
    (good === 'geld' ? amount === undefined || isCoin(unit) : !isCoin(unit));
const UNIT_HINT =
    'Geld braucht Schilling oder Pfennig, eine Ware eine andere Einheit, und keine Einheit steht ohne Menge';

/** One payer, or several who each owe the same. Without it, the place itself does. */
const from = z
    .union([text.transform(name => [name]), z.array(text).min(1)])
    .refine(names => new Set(names).size === names.length, 'jeder Zahler nur einmal')
    .optional();
const shared = {
    from,
    /** A lord, or the place that collects it. Without it, the lord of the mention. */
    to: id.optional(),
    /** What the source leaves open. No check may build on it. */
    unsure: z.enum(['good', 'amount', 'unit']).optional(),
};

const dueSchema = z
    .strictObject({
        ...amounts,
        ...shared,
        /** Every how many years. Without it, every year. */
        every: z.number().int().min(2).optional(),
        /** What the payer may give instead. */
        or: z.strictObject(amounts).refine(fitsUnit, UNIT_HINT).optional(),
        /** What this payment replaces. "hofdienst" is the service at the farm that collects it. */
        instead: z.enum(['frondienst', 'hofdienst', 'fisch']).optional(),
        /** What the money was raised for, if the source says so. */
        for: z.enum(['koenigsdienst', 'schiff', 'hof']).optional(),
    })
    .refine(fitsUnit, UNIT_HINT)
    .refine(
        due => due.good === 'geld' || (due.instead === undefined && due.for === undefined),
        '„instead“ und „for“ gibt es nur bei Geld'
    )
    .refine(
        ({ amount, unsure }) => unsure !== 'amount' || amount !== undefined,
        'eine fehlende Menge ist nicht unsicher'
    )
    .refine(({ unit, unsure }) => unsure !== 'unit' || unit !== undefined, 'eine fehlende Einheit ist nicht unsicher');

const serviceSchema = z.strictObject({
    /** Wood is counted in wagons. */
    service: z.enum(['beherbergen', 'fuhren', 'holz-liefern', 'pferd-fuettern', 'schweinehirt-stellen', 'bauen']),
    from,
    to: shared.to,
    /** How often a year, or "jederzeit" for whenever the lord asks. */
    times: z.union([z.number().int().positive(), z.literal('jederzeit')]).optional(),
    amount: z.number().int().positive().optional(),
    /** Without it, `amount` counts for the whole year. */
    per: z.enum(['woche']).optional(),
    /** The part of the year, with the days that the source names. */
    during: text.optional(),
    /** For how many months of the year. */
    months: z.number().int().min(1).max(12).optional(),
});

/** What people of a place owed and had to do, listed under the mention that proves it, like `precision`. */
export const obligations = {
    dues: z.record(mentionTitle, z.array(dueSchema).min(1)).default({}),
    services: z.record(mentionTitle, z.array(serviceSchema).min(1)).default({}),
};

/** With the mention, whose years say how strictly it counts for the map, and with the receiver filled in. */
type Owed<T> = Omit<T, 'to'> & { to: string; mention: Mention };
export type Due = Owed<z.infer<typeof dueSchema>>;
export type Service = Owed<z.infer<typeof serviceSchema>>;

/** Also keeps those of other times: how much they count is up to the check, not to the reader. */
export function readOwed<T extends { to?: string | undefined }>(
    use: string,
    entries: Record<string, T[]>,
    mentionOf: (title: string, use: string) => Mention
): Owed<T>[] {
    return Object.entries(entries).flatMap(([title, owed]) => {
        const mention = mentionOf(title, use);
        return owed.map(entry => {
            const to = entry.to ?? mention.lord;
            if (to === undefined) throw new Error(`${use}: ${title} nennt keinen Grundherrn, also ist „to“ nötig`);
            return { ...entry, to, mention };
        });
    });
}

/** Dues and services that go to nobody we know. */
export const unknownReceivers = (
    places: readonly { id: string; dues: readonly Due[]; services: readonly Service[] }[],
    isKnown: (receiver: string) => boolean
): string[] =>
    places.flatMap(({ id: place, dues, services }) =>
        [...new Set([...dues, ...services].map(({ to }) => to))]
            .filter(to => !isKnown(to))
            .map(to => `${place}: Empfänger „${to}“ ist weder Grundherr noch Ort`)
    );
