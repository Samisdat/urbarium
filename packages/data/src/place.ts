import matter from 'gray-matter';

import { existenceLevel, weakerLevel } from './level.ts';
import { readEvidence } from './mention.ts';
import { placeHeadSchema, positionSchema } from './schema.ts';
import { splitSections } from './sections.ts';

import type { Level } from './level.ts';
import type { Mention } from './mention.ts';
import type { z } from 'zod';

export type PlaceKind = z.infer<typeof placeHeadSchema>['art'];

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

export function parsePlace(id: string, markdown: string): Place {
    const { data, content } = matter(markdown);
    const head = placeHeadSchema.parse(data);
    const { position, mentions } = readEvidence(splitSections(content));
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
