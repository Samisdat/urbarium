import matter from 'gray-matter';
import { z } from 'zod';

import { id, text } from './schema.ts';
import { useSourceKinds } from './statement.ts';

import type { ReadAll } from './society.ts';

/** Only these licences may enter the repository (ADR 0011). */
const LICENCES = ['dl-de/zero-2-0', 'dl-de/by-2-0', 'CC-BY-4.0', 'gemeinfrei', 'nur-fakten'] as const;
type Licence = (typeof LICENCES)[number];

/** What kind of work a source is. Its weight is in statement.ts (ADR 0031). */
const SOURCE_KINDS = [
    'zeitquelle',
    'forschung',
    'inventar',
    'geodaten',
    'heimatkunde',
    'nachschlagewerk',
    'presse',
] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

/** German copyright lasts until the end of the 70th year after the last contributor died. */
function isPublicDomain(died: number): boolean {
    return died + 70 < new Date().getFullYear();
}

const sourceSchema = z
    .strictObject({
        title: text,
        year: z.number().int(),
        licence: z.enum(LICENCES),
        kind: z.enum(SOURCE_KINDS),
        /** The work this one was only read in. It counts with the weight of that work. */
        via: id.optional(),
        /** Year the last contributor with a copyright died, required for "gemeinfrei". */
        died: z.number().int().optional(),
        /** To the text, or to a library catalogue if it is not online (ADR 0031). */
        link: z.url(),
        /** Name of the provider as it wants to be called, and whether the data were changed. */
        credit: text.optional(),
        note: text.optional(),
    })
    .refine(
        ({ licence, died }) => licence !== 'gemeinfrei' || (died !== undefined && isPublicDomain(died)),
        'gemeinfrei braucht „died“, und das muss mehr als 70 Jahre her sein'
    )
    .refine(
        ({ licence, credit }) => licence !== 'dl-de/by-2-0' || credit !== undefined,
        'dl-de/by-2-0 braucht „credit“ mit Bereitsteller und Hinweis auf Änderungen'
    );

export interface Source {
    title: string;
    link: string;
    kind: SourceKind;
    licence: Licence;
    /** How the provider wants to be named, for data under dl-de/by-2-0 (ADR 0011). */
    credit?: string;
}

/** Reads every source and hands their kinds to the statements, which weigh by them. */
export function readSources(readAll: ReadAll, errors: string[]): Record<string, Source> {
    const read = readAll('sources', '.md', (id, text) => ({ id, ...sourceSchema.parse(matter(text).data) }));
    const sources = Object.fromEntries(
        read.map(({ id, title, link, kind, licence, credit }): [string, Source] => [
            id,
            { title, link, kind, licence, ...(credit !== undefined && { credit }) },
        ])
    );
    for (const { id, via } of read) {
        if (via !== undefined && !Object.hasOwn(sources, via)) errors.push(`sources/${id}.md: „${via}“ gibt es nicht`);
    }
    // A source read only in another work counts like that work (ADR 0031).
    useSourceKinds(
        Object.fromEntries(
            read.map(({ id, kind, via }) => [id, (via === undefined ? undefined : sources[via]?.kind) ?? kind])
        )
    );
    return sources;
}

/** Words of protected research stay out of the repository, only facts and a link go in (ADR 0011). */
export function quotesOutOfBounds(
    entries: readonly { id: string; mentions: readonly { source: string; quote: string | undefined }[] }[],
    sources: Readonly<Record<string, Source>>
): string[] {
    return entries.flatMap(({ id, mentions }) =>
        mentions
            .filter(({ source, quote }) => quote !== undefined && sources[source]?.licence === 'nur-fakten')
            .map(({ source }) => `${id}: aus „${source}“ ist kein wörtliches Zitat erlaubt, nur Fakten`)
    );
}
