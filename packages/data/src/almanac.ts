import matter from 'gray-matter';
import { z } from 'zod';

import { linkSchema } from './projection.ts';
import { id, text } from './words.ts';

import type { ReadAll } from './society.ts';

const GROUPS = [
    'Haus und Hof',
    'Vieh',
    'Feld',
    'Wald',
    'Arbeit',
    'Menschen',
    'Glaube',
    'Wege und Wasser',
    'Abgaben und Herrschaft',
] as const;

const entrySchema = z.strictObject({
    name: text,
    group: z.enum(GROUPS),
    /** What it explains in a scene, by the kind of the thing. */
    kinds: z.array(text),
    summary: text,
    /** Without sources a section is general knowledge that nobody has checked yet, and the card says so. */
    sections: z.array(z.strictObject({ title: text, text, sources: z.array(id) })).min(1),
    related: z.array(id),
});
/** What something was for, in a few sentences. */
export type AlmanacEntry = z.infer<typeof entrySchema> & { id: string };

const powerSchema = linkSchema.extend({
    role: text,
    name: text,
    /** The card that says more. */
    opens: z.strictObject({ kind: z.enum(['place', 'person', 'family']), id }).optional(),
});
const speakerSchema = linkSchema.extend({
    office: text,
    /** Id of somebody invented in the scene (ADR 0039). */
    resident: id,
    /** What the office is about, for the life of that person. */
    duty: text,
    /** Entry of the almanac that says more. */
    entry: id,
});
const villageSchema = z.strictObject({
    name: text,
    place: id,
    /** In the scene. */
    people: z.number().int().positive(),
    powers: z.array(powerSchema),
    /** Who speaks for the farmers among themselves and to the lords. */
    speaker: speakerSchema.optional(),
});
/** Who had a say in a village with a scene of its own. */
export type Village = z.infer<typeof villageSchema> & { id: string };

function headOf(markdown: string): unknown {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    return data;
}

/** The almanac and the villages, checked against each other. */
export function readAlmanac(readAll: ReadAll) {
    const almanac = readAll('almanac', '.md', (name, markdown): AlmanacEntry => ({
        id: name,
        ...entrySchema.parse(headOf(markdown)),
    }));
    const villages = readAll('villages', '.md', (name, markdown): Village => ({
        id: name,
        ...villageSchema.parse(headOf(markdown)),
    }));
    const known = new Set(almanac.map(entry => entry.id));
    const kinds = almanac.flatMap(entry => entry.kinds);
    const errors = [
        ...almanac.flatMap(entry =>
            entry.related
                .filter(other => !known.has(other) || other === entry.id)
                .map(other => `almanac/${entry.id}: Eintrag „${other}“ gibt es nicht`)
        ),
        ...villages.flatMap(({ id: village, speaker }) =>
            speaker === undefined || known.has(speaker.entry)
                ? []
                : [`villages/${village}: Eintrag „${speaker.entry}“ gibt es nicht`]
        ),
        ...kinds
            .filter((kind, index) => kinds.indexOf(kind) !== index)
            .map(kind => `almanac: „${kind}“ erklären zwei Einträge`),
    ];
    const references = [
        ...almanac.flatMap(({ id: entry, sections }) =>
            sections.flatMap(({ sources }) => sources.map(source => ({ id: `almanac/${entry}`, source })))
        ),
        ...villages.flatMap(({ id: village, powers, speaker }) =>
            [...powers, ...(speaker === undefined ? [] : [speaker])].flatMap(({ sources }) =>
                sources.map(source => ({ id: `villages/${village}`, source }))
            )
        ),
    ];
    return { almanac, villages, errors, references };
}
