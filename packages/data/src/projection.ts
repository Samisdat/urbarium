import matter from 'gray-matter';
import { z } from 'zod';

import { id, text } from './words.ts';

/** One link of the chain. Without sources it is an assumption of our own. */
export const linkSchema = z.strictObject({ reason: text, sources: z.array(id) });

const projectionSchema = z.strictObject({
    name: text,
    plural: text,
    /** That there were such things around here in that time. It needs a source. */
    occurrence: linkSchema.refine(({ sources }) => sources.length > 0, 'das Vorkommen braucht eine Quelle'),
    density: linkSchema,
    placement: linkSchema,
    appearance: linkSchema,
});

/** What must have been there although no source names a single one (ADR 0020). */
export type Projection = z.infer<typeof projectionSchema> & { id: string };

export function parseProjection(id: string, markdown: string): Projection {
    const { data, content } = matter(markdown);
    if (content.trim() !== '') throw new Error('alles steht im Kopf der Datei, darunter kommt kein Text');
    return { id, ...projectionSchema.parse(data) };
}

export const referencesOfProjection = ({ id, occurrence, density, placement, appearance }: Projection) =>
    [occurrence, density, placement, appearance].flatMap(({ sources }) =>
        sources.map(source => ({ id: `projections/${id}`, source }))
    );
