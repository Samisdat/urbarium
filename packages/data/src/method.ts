import matter from 'gray-matter';
import { z } from 'zod';

import { id, text } from './schema.ts';

const methodSchema = z.strictObject({
    title: text,
    summary: text,
    sources: z.array(id),
    adrs: z.array(z.string().regex(/^\d{4}$/, 'eine Nummer wie "0015"')),
});

/** An article that explains how the map is made and what is assumed (ADR 0031). */
export interface Method {
    id: string;
    title: string;
    summary: string;
    sources: string[];
    adrs: string[];
    /** Markdown below the title. */
    body: string;
}

export function parseMethod(id: string, markdown: string): Method {
    const { data, content } = matter(markdown);
    const head = methodSchema.parse(data);
    const [first, ...rest] = content.trim().split('\n');
    if (first !== `# ${head.title}`) throw new Error('die erste Zeile ist „# “ und der Titel');
    return { id, ...head, body: rest.join('\n').trim() };
}

/** Every assumption has to name an article that exists. */
export function unknownMethods(
    uses: readonly { id: string; method: string | undefined }[],
    methods: readonly Method[]
): string[] {
    return uses
        .filter(({ method }) => method !== undefined && !methods.some(other => other.id === method))
        .map(({ id, method }) => `${id}: Artikel „${method}“ gibt es nicht in data/methods`);
}
