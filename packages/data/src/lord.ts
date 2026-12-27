import { z } from 'zod';

import { id, text } from './schema.ts';

const TINCTURES = ['gold', 'silber', 'rot', 'blau', 'schwarz', 'gruen'] as const;
export type Tincture = (typeof TINCTURES)[number];

/** Real arms (ADR 0030). A seal shows the figure but no colours, so both can be missing. */
export const armsSchema = z
    .strictObject({
        text: text,
        /** The figure, if there is a drawing for it. */
        charge: z.enum(['loewe', 'kreuz', 'schachbalken', 'wechselzinnenbalken']).optional(),
        /** Ground first, then the figure. A chequered bar has two. */
        colours: z.array(z.enum(TINCTURES)).min(2).max(3).optional(),
        sources: z.array(id).min(1),
    })
    .refine(
        ({ charge, colours }) => colours === undefined || charge !== undefined,
        '„colours“ ohne „charge“ zeichnet nichts'
    );
export type Arms = z.infer<typeof armsSchema>;

export const lordSchema = z.strictObject({
    name: text,
    kind: z.enum(['stift', 'kloster', 'adel', 'landesherr']),
    dye: z.enum(['madder', 'vermilion', 'woad', 'lapis', 'verdigris']),
    /** One letter on the shield, so nobody has to tell lords apart by colour. */
    sign: z.string().length(1),
    /** Takes the place of the invented shield. */
    arms: armsSchema.optional(),
    /** The family behind the lord, which then brings its arms (ADR 0030). */
    family: id.optional(),
});

export interface Lord extends Pick<z.infer<typeof lordSchema>, 'name' | 'kind' | 'dye' | 'sign'> {
    /** The real ones, its own or those of its family (ADR 0030). */
    arms: Arms | undefined;
    family: string | undefined;
}
