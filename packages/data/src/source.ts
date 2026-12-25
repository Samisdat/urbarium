import matter from 'gray-matter';
import { z } from 'zod';

import { id, text } from './schema.ts';
import { useSourceKinds } from './statement.ts';

import type { ReadAll } from './society.ts';

/** Only these licences may enter the repository (ADR 0011). */
const LICENCES = ['dl-de/zero-2-0', 'CC-BY-4.0', 'gemeinfrei', 'nur-fakten'] as const;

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
        link: z.url().optional(),
        note: text.optional(),
    })
    .refine(
        ({ licence, died }) => licence !== 'gemeinfrei' || (died !== undefined && isPublicDomain(died)),
        'gemeinfrei braucht „died“, und das muss mehr als 70 Jahre her sein'
    );

export interface Source {
    title: string;
    link: string | undefined;
    kind: SourceKind;
}

/** Reads every source and hands their kinds to the statements, which weigh by them. */
export function readSources(readAll: ReadAll, errors: string[]): Record<string, Source> {
    const read = readAll('sources', '.md', (id, text) => ({ id, ...sourceSchema.parse(matter(text).data) }));
    const sources = Object.fromEntries(
        read.map(({ id, title, link, kind }): [string, Source] => [id, { title, link, kind }])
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
