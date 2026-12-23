import matter from 'gray-matter';

import { existenceLevel, weakerLevel } from './level.ts';
import { mentionSchema, placeHeadSchema, positionSchema, yearSchema } from './schema.ts';
import { splitSections } from './sections.ts';

import type { Level } from './level.ts';
import type { Section } from './sections.ts';
import type { z } from 'zod';

export type PlaceKind = z.infer<typeof placeHeadSchema>['art'];

interface Mention {
    year: number;
    source: string;
    page: string;
    lord: string | undefined;
    stillStanding: boolean;
    statement: string;
    verified: boolean;
}

export interface Place {
    id: string;
    name: string;
    kind: PlaceKind;
    symbol: 'turm' | undefined;
    east: number;
    north: number;
    position: Level;
    existence: Level;
    level: Level;
    mentions: Mention[];
}

const MENTION_TITLE = /^Nennung (\d+)$/;

function toMention(section: Section): Mention {
    const year = yearSchema.parse(MENTION_TITLE.exec(section.title)?.[1]);
    const fields = mentionSchema.parse(section.fields);
    if (section.prose === '') throw new Error(`„${section.title}“ sagt nichts aus`);
    return {
        year,
        source: fields.Quelle,
        page: fields.Seite,
        lord: fields.Grundherr,
        stillStanding: fields['Steht noch'] === 'ja',
        statement: section.prose,
        // The solarsteinn log is not read yet, so nothing counts as verified (ADR 0010).
        verified: false,
    };
}

export function parsePlace(id: string, markdown: string): Place {
    const { data, content } = matter(markdown);
    const head = placeHeadSchema.parse(data);
    const sections = splitSections(content);

    const [position, ...duplicates] = sections.filter(section => section.title === 'Lage');
    if (position === undefined || duplicates.length > 0) throw new Error('genau ein Abschnitt „Lage“ ist nötig');
    const unknown = sections.find(section => section !== position && !MENTION_TITLE.test(section.title));
    if (unknown !== undefined) throw new Error(`unbekannter Abschnitt „${unknown.title}“`);

    const mentions = sections.filter(section => section !== position).map(toMention);
    if (mentions.length === 0) throw new Error('mindestens eine Nennung ist nötig');

    const { Ost: east, Nord: north, Stufe: positionLevel } = positionSchema.parse(position.fields);
    const existence = existenceLevel(mentions);
    return {
        id,
        name: head.name,
        kind: head.art,
        symbol: head.symbol,
        east,
        north,
        position: positionLevel,
        existence,
        level: weakerLevel(existence, positionLevel),
        mentions,
    };
}
