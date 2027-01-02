import matter from 'gray-matter';
import { z } from 'zod';

import { readMentions } from './mention.ts';
import { roadMentionSchema } from './schema.ts';
import { splitSections } from './sections.ts';
import { id as idSchema, text } from './words.ts';

import type { Mention } from './mention.ts';
import type { Section } from './sections.ts';

/** Where a house stood, seen from another one. Sources say nothing more exact (ADR 0033). */
const SIDES = ['beside', 'opposite', 'behind', 'north', 'south', 'near'] as const;
type Side = (typeof SIDES)[number];

const HOUSE_KINDS = ['wohnhaus', 'hofstatt', 'backhaus', 'gemeindehaus'] as const;

const quarterHeadSchema = z.strictObject({
    name: text,
    /** The town it belongs to. */
    place: idSchema,
    /** Neighbours that have no mention of their own. */
    landmarks: z.record(idSchema, text).default({}),
    houses: z.record(idSchema, z.strictObject({ name: text, kind: z.enum(HOUSE_KINDS) })),
});

const neighbours = z
    .string()
    .transform(value => value.split(',').map(part => part.trim()))
    .pipe(z.array(idSchema).min(1))
    .optional();

const houseMentionSchema = roadMentionSchema.extend({
    owner: text.optional(),
    beside: neighbours,
    opposite: neighbours,
    behind: neighbours,
    north: neighbours,
    south: neighbours,
    near: neighbours,
});

interface HouseMention extends Mention {
    owner: string | undefined;
    neighbours: { side: Side; id: string }[];
}

interface House {
    id: string;
    name: string;
    kind: (typeof HOUSE_KINDS)[number];
    mentions: HouseMention[];
}

/** Houses of one quarter in one file, because hundreds of files would be too many (ADR 0024). */
export interface Quarter {
    id: string;
    name: string;
    place: string;
    houses: House[];
}

const TITLE = /^(.+), (Nennung (?:um )?\d+)$/;

function readHouseMention(
    section: Section,
    isVerified: (section: string) => boolean
): { house: string; mention: HouseMention } {
    const [, house, title] = TITLE.exec(section.title) ?? [];
    if (house === undefined || title === undefined) {
        throw new Error(`„${section.title}“ muss „Name des Hauses, Nennung Jahr“ heißen`);
    }
    const { source, page, link, owner, ...sides } = houseMentionSchema.parse(section.fields);
    const [mention] = readMentions(
        [{ ...section, title, fields: { source, page, ...(link === undefined ? {} : { link }) } }],
        isVerified
    );
    if (mention === undefined) throw new Error(`„${section.title}“ ist nicht lesbar`);
    return {
        house,
        mention: {
            ...mention,
            resolution: 'bau',
            owner,
            neighbours: SIDES.flatMap(side => (sides[side] ?? []).map(id => ({ side, id }))),
        },
    };
}

export function parseQuarter(id: string, markdown: string, isVerified: (section: string) => boolean): Quarter {
    const { data, content } = matter(markdown);
    const { name, place, landmarks, houses: heads } = quarterHeadSchema.parse(data);
    const read = splitSections(content).map(section => readHouseMention(section, isVerified));

    const names = Object.values(heads).map(head => head.name);
    if (new Set(names).size < names.length) throw new Error('zwei Häuser heißen gleich');
    const stranger = read.find(({ house }) => !names.includes(house));
    if (stranger !== undefined) throw new Error(`Haus „${stranger.house}“ fehlt im Kopf der Datei`);
    const twice = Object.keys(heads).find(key => Object.hasOwn(landmarks, key));
    if (twice !== undefined) throw new Error(`„${twice}“ steht unter „houses“ und „landmarks“`);

    const houses = Object.entries(heads).map(([key, head]): House => {
        const mentions = read.filter(({ house }) => house === head.name).map(({ mention }) => mention);
        if (mentions.length === 0) throw new Error(`Haus „${head.name}“ hat keine Nennung`);
        for (const neighbour of mentions.flatMap(mention => mention.neighbours)) {
            if (neighbour.id === key) throw new Error(`Haus „${head.name}“ ist sein eigener Nachbar`);
            if (!Object.hasOwn(heads, neighbour.id) && !Object.hasOwn(landmarks, neighbour.id)) {
                throw new Error(`Haus „${head.name}“: Nachbar „${neighbour.id}“ gibt es nicht`);
            }
        }
        return { id: key, ...head, mentions };
    });
    return { id, name, place, houses };
}

/** One error for every quarter whose town has no file. */
export const misplacedQuarters = (quarters: readonly Quarter[], placeExists: (id: string) => boolean): string[] =>
    quarters.filter(({ place }) => !placeExists(place)).map(({ id, place }) => `${id}: Ort „${place}“ gibt es nicht`);

export const housesOf = (quarters: readonly Quarter[]): House[] => quarters.flatMap(({ houses }) => houses);
