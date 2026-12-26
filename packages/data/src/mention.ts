import { mentionSchema, yearSchema } from './schema.ts';

import type { Resolution } from './schema.ts';
import type { Section } from './sections.ts';

export interface Mention {
    /** The year as written, "1182" or "um 1290". */
    title: string;
    year: number;
    /** First and last year it can mean (ADR 0025). The same as `year` if the source names one. */
    from: number;
    to: number;
    /** How closely it says where. Findings on the use of the land leave it out. */
    resolution: Resolution | undefined;
    /** The source only gives a period, written as "um 1290". */
    approximate: boolean;
    source: string;
    page: string;
    link: string | undefined;
    lord: string | undefined;
    holder: string | undefined;
    stillStanding: boolean;
    statement: string;
    quote: string | undefined;
    /** A human accepted this section in solarsteinn (ADR 0010). */
    verified: boolean;
}

const MENTION_TITLE = /^Nennung (um )?(\d+)$/;

function toMention(section: Section, verified: boolean): Mention {
    const title = MENTION_TITLE.exec(section.title);
    const year = yearSchema.parse(title?.[2]);
    const fields = mentionSchema.parse(section.fields);
    if (section.prose === '') throw new Error(`„${section.title}“ sagt nichts aus`);
    return {
        title: `${title?.[1] ?? ''}${year}`,
        year,
        from: year,
        to: year,
        resolution: undefined,
        approximate: title?.[1] !== undefined,
        source: fields.source,
        page: fields.page,
        link: fields.link,
        lord: fields.lord,
        holder: fields.holder,
        quote: fields.quote,
        stillStanding: fields.stillStanding === 'ja',
        statement: section.prose,
        verified,
    };
}

/** Reads sections that all have to be mentions. */
export function readMentions(sections: readonly Section[], isVerified: (section: string) => boolean): Mention[] {
    const unknown = sections.find(({ title }) => !MENTION_TITLE.test(title));
    if (unknown !== undefined) throw new Error(`unbekannter Abschnitt „${unknown.title}“`);
    if (sections.length === 0) throw new Error('mindestens eine Nennung ist nötig');
    return sections.map(section => toMention(section, isVerified(section.text)));
}

/** Splits an entry into its one section "Lage" and its mentions. Places and findings share this form. */
export function readEvidence(
    sections: readonly Section[],
    isVerified: (section: string) => boolean
): { position: Section; positionVerified: boolean; mentions: Mention[] } {
    const [position, ...duplicates] = sections.filter(section => section.title === 'Lage');
    if (position === undefined || duplicates.length > 0) throw new Error('genau ein Abschnitt „Lage“ ist nötig');
    const mentions = readMentions(
        sections.filter(section => section !== position),
        isVerified
    );
    return { position, positionVerified: isVerified(position.text), mentions };
}
