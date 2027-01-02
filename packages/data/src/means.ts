import matter from 'gray-matter';
import { z } from 'zod';

import activities from '../../../data/activities.json' with { type: 'json' };
import animals from '../../../data/animals.json' with { type: 'json' };
import { WORKDAYS } from './economy.ts';
import { linkSchema } from './projection.ts';
import { text } from './words.ts';

import type { ActivityId, AnimalId } from './economy.ts';
import type { ReadAll } from './society.ts';

const amount = z.number().positive();
/** Why something changes hands or is there at all (ADR 0054). */
const causeSchema = z.enum(['taetigkeit', 'pflicht', 'tausch', 'verbrauch']);
export type Cause = z.infer<typeof causeSchema>;

const isActivity = (key: string): key is ActivityId => Object.hasOwn(activities, key);
/** A part has the name of its activity, so both are written only once. */
const part = z
    .strictObject({ activity: z.string().refine(isActivity, 'steht nicht in activities.json'), amount })
    .transform(({ activity, amount: days }) => ({ name: activities[activity].name, activity, amount: days }));
/** Days for one kind of work, and what they consist of as far as it is known. */
const labour = z.array(
    z.strictObject({
        name: text,
        amount,
        cause: causeSchema.default('taetigkeit'),
        parts: z.array(part).min(1).optional(),
    })
);
const moneyList = z.array(
    z.strictObject({
        name: text,
        amount,
        cause: causeSchema,
        /** The price of what the house sells. That of animals has to fit to them, that of cheese says how much it is. */
        sells: z.enum(['vieh', 'kaese']).optional(),
    })
);

const isAnimal = (key: string): key is AnimalId => Object.hasOwn(animals, key);
const herdList = z.array(
    z.strictObject({
        name: text,
        animal: z.string().refine(isAnimal, 'steht nicht in animals.json'),
        amount,
        cause: causeSchema,
    })
);

const meansSchema = z.strictObject({
    /** What this kind of house is called on its card. */
    name: text,
    house: z.enum(['koetter', 'bauer', 'grosser-bauer', 'fronhof', 'pfarrhof', 'rittersitz']),
    /** Animals that come and go in a year. What stays is not in here. */
    herd: z.strictObject({ in: herdList, out: herdList, why: linkSchema }),
    /** Pence. Knights have a purse of their own. */
    money: z.strictObject({ in: moneyList, out: moneyList, why: linkSchema }).optional(),
    /** The entry of the money that goes to the lord of the land. */
    rent: text.optional(),
    work: z.strictObject({
        /** Grown people who can work the whole year, children count in part. */
        hands: amount,
        /** Days a year, without crafts and wages. */
        days: labour.min(1),
        /** Days that have to be hired, because the land is more than the house can work. */
        hired: amount.optional(),
        why: linkSchema,
    }),
});

/** Animals, money and days of a house, where no source of ours gives them (step 20). */
export type Means = z.infer<typeof meansSchema> & { id: string };

const sum = (entries: readonly { amount: number }[]) => entries.reduce((total, entry) => total + entry.amount, 0);
/** Herds and prices have fractions, and those do not add up to the last digit. */
const isMore = (one: number, other: number) => one - other > 1e-6;

/** Every kind of animal by itself, and the pence for those that are sold. */
function herdErrors({ herd, money }: Pick<Means, 'herd' | 'money'>): string[] {
    const kinds = [...new Set([...herd.in, ...herd.out].map(({ animal }) => animal))];
    const of = (side: 'in' | 'out', kind: AnimalId) => sum(herd[side].filter(({ animal }) => animal === kind));
    const sold = herd.out.filter(({ cause }) => cause === 'tausch');
    const worth = sold.reduce((total, { animal, amount: heads }) => {
        const entry = animals[animal];
        if (!('price' in entry)) throw new Error(`${entry.name}: ohne Preis kann ihn niemand verkaufen`);
        return total + heads * entry.price;
    }, 0);
    const paid = sum(money?.in.filter(({ sells }) => sells === 'vieh') ?? []);
    return [
        ...kinds
            .filter(kind => isMore(of('out', kind), of('in', kind)))
            .map(kind => `mehr Tiere gehen, als dazukommen: ${animals[kind].name}`),
        ...(!isMore(worth, paid) && !isMore(paid, worth)
            ? []
            : [`verkauft Tiere für ${worth} Pfennige, bekommt aber ${paid}`]),
    ];
}

/** Nobody sells more animals than are born, spends more than he gets or works more days than there are. */
function parseMeans(id: string, markdown: string): Means {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    const means = { id, ...meansSchema.parse(data) };
    const { name, herd, money, rent, work } = means;
    const [wrongHerd] = herdErrors({ herd, money });
    if (wrongHerd !== undefined) throw new Error(`${name}: ${wrongHerd}`);
    if (money !== undefined && isMore(sum(money.out), sum(money.in)))
        throw new Error(`${name}: gibt mehr Geld aus als ein`);
    const wrong = work.days.find(({ amount: whole, parts }) => parts !== undefined && sum(parts) !== whole);
    if (wrong !== undefined) throw new Error(`${name}: die Teile von „${wrong.name}“ ergeben nicht die Summe`);
    if (sum(work.days) > work.hands * WORKDAYS + (work.hired ?? 0))
        throw new Error(`${name}: arbeitet mehr Tage, als es gibt`);
    if (work.hired !== undefined && sum(work.days) < work.hands * WORKDAYS)
        throw new Error(`${name}: braucht keinen Lohn`);
    if (rent !== undefined && !money?.out.some(entry => entry.name === rent)) {
        throw new Error(`${name}: „${rent}“ steht nicht bei den Ausgaben`);
    }
    return means;
}

export function readMeans(readAll: ReadAll) {
    const means = readAll('means', '.md', parseMeans);
    const twice = means.filter(({ house }, index) => means.findIndex(other => other.house === house) !== index);
    return {
        means,
        errors: twice.map(({ id, house }) => `means/${id}: „${house}“ gibt es schon`),
        references: means.flatMap(({ id, herd, money, work }) =>
            [herd.why, ...(money === undefined ? [] : [money.why]), work.why].flatMap(({ sources }) =>
                sources.map(source => ({ id: `means/${id}`, source }))
            )
        ),
    };
}
