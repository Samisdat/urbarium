import matter from 'gray-matter';

import { checkedLevel, existenceLevel, weakerLevel } from './level.ts';
import { readEvidence } from './mention.ts';
import { placeHeadSchema, positionSchema, residentsElsewhereSchema, residentsSchema } from './schema.ts';
import { splitSections } from './sections.ts';

import type { Level } from './level.ts';
import type { Mention } from './mention.ts';
import type { z } from 'zod';

export type PlaceKind = z.infer<typeof placeHeadSchema>['art'];

/** Around this year the map wants to know who owned a place (ADR 0008). */
const YEAR = 1300;
const LATEST = 1350;

/** Who owned a place or held it, with the mention closest to 1300. */
interface Holding {
    name: string;
    year: number;
    approximate: boolean;
}

export interface Place {
    id: string;
    name: string;
    kind: PlaceKind;
    symbol: 'turm' | undefined;
    east: number;
    north: number;
    position: Level;
    positionVerified: boolean;
    existence: Level;
    level: Level;
    mentions: Mention[];
    /** Estimated number of people, always a range (ADR 0017). */
    residents: [from: number, to: number] | undefined;
    /** Id of the place that counts the people of this one, for example the village of a church. */
    residentsAt: string | undefined;
    /** Id of the lord. Undefined means unknown, never "nobody". */
    lord: Holding | undefined;
    holder: Holding | undefined;
}

function closest(mentions: readonly Mention[], nameOf: (mention: Mention) => string | undefined): Holding | undefined {
    const [first] = mentions
        .flatMap(mention => {
            const name = nameOf(mention);
            return name === undefined || mention.year > LATEST
                ? []
                : [{ name, year: mention.year, approximate: mention.approximate }];
        })
        .sort((a, b) => Math.abs(a.year - YEAR) - Math.abs(b.year - YEAR));
    return first;
}

function countResidents(fields: Record<string, string>): [from: number, to: number] {
    const { Haushalte: households, 'Personen je Haushalt': size } = residentsSchema.parse(fields);
    return [households[0] * size[0], households[1] * size[1]];
}

export function parsePlace(id: string, markdown: string, isVerified: (section: string) => boolean): Place {
    const { data, content } = matter(markdown);
    const head = placeHeadSchema.parse(data);
    const sections = splitSections(content);
    const [residents, ...others] = sections.filter(({ title }) => title === 'Einwohner');
    if (others.length > 0) throw new Error('höchstens ein Abschnitt „Einwohner“ ist erlaubt');
    const { position, positionVerified, mentions } = readEvidence(
        sections.filter(({ title }) => title !== 'Einwohner'),
        isVerified
    );
    const { Ost: east, Nord: north, Stufe } = positionSchema.parse(position.fields);
    const positionLevel = checkedLevel(Stufe, positionVerified);
    const elsewhere =
        residents && 'Zählt zu' in residents.fields
            ? residentsElsewhereSchema.parse(residents.fields)['Zählt zu']
            : undefined;
    const existence = existenceLevel(mentions);
    return {
        id,
        name: head.name,
        kind: head.art,
        symbol: head.symbol,
        east,
        north,
        position: positionLevel,
        positionVerified,
        existence,
        level: weakerLevel(existence, positionLevel),
        mentions,
        residents: elsewhere === undefined ? residents && countResidents(residents.fields) : undefined,
        residentsAt: elsewhere,
        lord: closest(mentions, ({ lord }) => lord),
        holder: closest(mentions, ({ holder }) => holder),
    };
}
