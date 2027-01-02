import matter from 'gray-matter';
import { z } from 'zod';

import { coordinate, lineSchema } from './schema.ts';
import { id, text } from './words.ts';

const step = z.string().regex(/^\d{2}-[a-z-]+$/, 'ein Schritt wie „04-baeche“');
const target = { step, at: coordinate };

/** Either the computed thing goes away, or something about it changes. */
const fixSchema = z.union([
    z.strictObject({ ...target, drop: z.literal(true) }),
    z
        .strictObject({
            ...target,
            name: text.optional(),
            /** Where an old name stands. Without it the name counts as makeshift. */
            nameSource: id.optional(),
            /** One more sentence for the reader of the map. */
            note: text.optional(),
            /** Replaces the computed course, for example with the one on an old map. */
            course: z
                .strictObject({
                    ground: lineSchema.shape.properties.shape.ground,
                    sources: z.array(id).min(1),
                    points: z.array(coordinate).min(2),
                })
                .optional(),
        })
        .refine(
            ({ name, note, course }) => name !== undefined || note !== undefined || course !== undefined,
            'ohne „drop“, „name“, „note“ oder „course“ ändert die Korrektur nichts'
        )
        .refine(
            ({ name, nameSource }) => name !== undefined || nameSource === undefined,
            '„nameSource“ braucht „name“'
        ),
]);

/** A correction by hand of something a step computes. It survives every new run (ADR 0038). */
export type Fix = z.infer<typeof fixSchema> & { id: string; reason: string };

/** Every source a correction rests on. */
export const sourcesOfFix = (fix: Fix): string[] =>
    'drop' in fix ? [] : [...(fix.course?.sources ?? []), ...(fix.nameSource === undefined ? [] : [fix.nameSource])];

export function parseFix(fixId: string, markdown: string): Fix {
    const { data, content } = matter(markdown);
    const reason = content.trim();
    if (reason === '') throw new Error('der Text fehlt, eine Korrektur braucht eine Begründung');
    return { id: id.parse(fixId), reason, ...fixSchema.parse(data) };
}
