import { mentionSchema, yearSchema } from './schema.ts';

import type { Section } from './sections.ts';

export interface Mention {
    year: number;
    /** The source only gives a period, written as "um 1290". */
    approximate: boolean;
    source: string;
    page: string;
    lord: string | undefined;
    holder: string | undefined;
    stillStanding: boolean;
    statement: string;
    verified: boolean;
}

const MENTION_TITLE = /^Nennung (um )?(\d+)$/;

function toMention(section: Section): Mention {
    const title = MENTION_TITLE.exec(section.title);
    const year = yearSchema.parse(title?.[2]);
    const fields = mentionSchema.parse(section.fields);
    if (section.prose === '') throw new Error(`„${section.title}“ sagt nichts aus`);
    return {
        year,
        approximate: title?.[1] !== undefined,
        source: fields.Quelle,
        page: fields.Seite,
        lord: fields.Grundherr,
        holder: fields.Inhaber,
        stillStanding: fields['Steht noch'] === 'ja',
        statement: section.prose,
        // The solarsteinn log is not read yet, so nothing counts as verified (ADR 0010).
        verified: false,
    };
}

/** Splits an entry into its one section "Lage" and its mentions. Places and findings share this form. */
export function readEvidence(sections: readonly Section[]): { position: Section; mentions: Mention[] } {
    const [position, ...duplicates] = sections.filter(section => section.title === 'Lage');
    if (position === undefined || duplicates.length > 0) throw new Error('genau ein Abschnitt „Lage“ ist nötig');
    const unknown = sections.find(section => section !== position && !MENTION_TITLE.test(section.title));
    if (unknown !== undefined) throw new Error(`unbekannter Abschnitt „${unknown.title}“`);

    const mentions = sections.filter(section => section !== position).map(toMention);
    if (mentions.length === 0) throw new Error('mindestens eine Nennung ist nötig');
    return { position, mentions };
}
