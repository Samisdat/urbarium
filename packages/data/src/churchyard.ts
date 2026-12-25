import { z } from 'zod';

import { holds } from './period.ts';
import { text } from './schema.ts';
import { groundStatement } from './statement.ts';

import type { Period } from './period.ts';
import type { placeHeadSchema } from './schema.ts';
import type { Section } from './sections.ts';
import type { Statement } from './statement.ts';

/** Where people were buried. It is part of a church and no place of its own (ADR 0033). */
export interface Churchyard {
    /** What is known about its shape and its wall. */
    reason: string;
    statement: Statement;
}

const churchyardSchema = z.strictObject({ reason: text, link: z.url().optional() });

export function readChurchyard(
    section: Section | undefined,
    basis: z.infer<typeof placeHeadSchema>['statements']['churchyard'],
    isVerified: (section: string) => boolean,
    period: Period
): Churchyard | undefined {
    if ((section === undefined) !== (basis === undefined)) {
        throw new Error('zu „Kirchhof“ gehört im Kopf der Datei „statements: churchyard“, sonst nicht');
    }
    if (section === undefined || basis === undefined) return undefined;
    const { reason, link } = churchyardSchema.parse(section.fields);
    if (!holds(basis.valid, period)) return undefined;
    const statement = groundStatement(basis.ground, basis.sources, isVerified(section.text));
    const references = statement.references.map((reference, index) =>
        index === 0 ? { ...reference, link } : reference
    );
    return { reason, statement: { ...statement, references } };
}
