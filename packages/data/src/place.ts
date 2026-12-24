import matter from 'gray-matter';

import { levelOf, weakerLevel } from './level.ts';
import { readEvidence } from './mention.ts';
import { originOfPlace } from './origin.ts';
import { placeHeadSchema, positionSchema, residentsElsewhereSchema, residentsSchema } from './schema.ts';
import { splitSections } from './sections.ts';
import { existenceStatement, groundStatement, lordStatement, yearStatement } from './statement.ts';

import type { Level } from './level.ts';
import type { Mention } from './mention.ts';
import type { Origin } from './origin.ts';
import type { rightSchema } from './schema.ts';
import type { Statement } from './statement.ts';
import type { z } from 'zod';

export type PlaceKind = z.infer<typeof placeHeadSchema>['art'];

/** Around this year the map wants to know who owned a place (ADR 0008). */
const YEAR = 1300;
const LATEST = 1350;

/** Who owned a place or held it, with the mention closest to 1300. */
interface Holding {
    name: string;
    /** The year as written in the mention. */
    when: string;
    statement: Statement;
}

/** What a place was allowed to be, as certain as the mention behind it (ADR 0018). */
export interface Right {
    kind: z.infer<typeof rightSchema>;
    when: string;
    statement: Statement;
}

export interface Place {
    id: string;
    name: string;
    kind: PlaceKind;
    symbol: 'turm' | undefined;
    /** Only rights that the place had by the time of the map. */
    rights: Right[];
    east: number;
    north: number;
    position: Statement;
    positionVerified: boolean;
    existence: Statement;
    level: Level;
    origin: Origin;
    mentions: Mention[];
    /** Estimated number of people, always a range (ADR 0017). */
    residents: { range: [from: number, to: number]; statement: Statement } | undefined;
    /** Id of the place that counts the people of this one, for example the village of a church. */
    residentsAt: string | undefined;
    /** Id of the lord. Undefined means unknown, never "nobody". */
    lord: Holding | undefined;
    holder: Holding | undefined;
}

/** The mention closest to 1300 that says something about it. */
function closest(mentions: readonly Mention[], saysIt: (mention: Mention) => boolean): Mention | undefined {
    return mentions
        .filter(mention => mention.year <= LATEST && saysIt(mention))
        .toSorted((a, b) => Math.abs(a.year - YEAR) - Math.abs(b.year - YEAR))[0];
}

function readLord(mentions: readonly Mention[], hints: readonly string[]): Holding | undefined {
    const naming = mentions.filter(({ year, lord }) => year <= LATEST && lord !== undefined);
    const mention = closest(naming, () => true);
    if (mention?.lord === undefined) return undefined;
    return { name: mention.lord, when: mention.title, statement: lordStatement(naming, mention.lord, hints) };
}

function readHolder(mentions: readonly Mention[]): Holding | undefined {
    const mention = closest(mentions, ({ holder }) => holder !== undefined);
    if (mention?.holder === undefined) return undefined;
    return { name: mention.holder, when: mention.title, statement: yearStatement(mention) };
}

function mentionOf(title: string, mentions: readonly Mention[], use: string): Mention {
    const [mention, ...others] = mentions.filter(candidate => candidate.title === title);
    if (mention === undefined) throw new Error(`${use}: die Nennung ${title} gibt es nicht`);
    if (others.length > 0) throw new Error(`${use}: die Nennung ${title} ist nicht eindeutig`);
    return mention;
}

const readRights = (rights: z.infer<typeof placeHeadSchema>['recht'], mentions: readonly Mention[]): Right[] =>
    rights
        .map(({ art, nennung }) => ({ art, mention: mentionOf(nennung, mentions, `Recht „${art}“`) }))
        .filter(({ mention }) => mention.year <= LATEST)
        .map(({ art, mention }) => ({ kind: art, when: mention.title, statement: yearStatement(mention) }));

function countResidents(fields: Record<string, string>): [from: number, to: number] {
    const { Haushalte: households, 'Personen je Haushalt': size } = residentsSchema.parse(fields);
    return [households[0] * size[0], households[1] * size[1]];
}

function readResidents(
    fields: Record<string, string> | undefined,
    basis: z.infer<typeof placeHeadSchema>['aussagen']['einwohner']
): Pick<Place, 'residents' | 'residentsAt'> {
    const elsewhere = fields && 'Zählt zu' in fields ? residentsElsewhereSchema.parse(fields)['Zählt zu'] : undefined;
    const counted = fields !== undefined && elsewhere === undefined;
    if (counted !== (basis !== undefined)) {
        throw new Error('zu „Einwohner“ gehört im Kopf der Datei „aussagen: einwohner“, sonst nicht');
    }
    if (!counted || basis === undefined) return { residents: undefined, residentsAt: elsewhere };
    // An estimate has nothing to compare with a source, so it needs no verdict (ADR 0010).
    const statement = groundStatement(basis.grund, basis.quellen, true);
    return { residents: { range: countResidents(fields), statement }, residentsAt: undefined };
}

export function parsePlace(id: string, markdown: string, isVerified: (section: string) => boolean): Place {
    const { data, content } = matter(markdown);
    const { name, art, symbol, recht, aussagen } = placeHeadSchema.parse(data);
    const sections = splitSections(content);
    const [residents, ...others] = sections.filter(({ title }) => title === 'Einwohner');
    if (others.length > 0) throw new Error('höchstens ein Abschnitt „Einwohner“ ist erlaubt');
    const evidence = readEvidence(
        sections.filter(({ title }) => title !== 'Einwohner'),
        isVerified
    );
    const { mentions } = evidence;
    const { Ost: east, Nord: north, Stufe } = positionSchema.parse(evidence.position.fields);
    const hints = { existenz: aussagen.existenz?.indirekt ?? [], grundherr: aussagen.grundherr?.indirekt ?? [] };
    for (const [use, titles] of Object.entries(hints)) for (const title of titles) mentionOf(title, mentions, use);

    const position = groundStatement(aussagen.lage.grund, aussagen.lage.quellen, evidence.positionVerified);
    if (levelOf(position.whenChecked) !== Stufe) {
        throw new Error(`Lage: Grund „${aussagen.lage.grund}“ passt nicht zur Stufe „${Stufe}“`);
    }
    const existence = existenceStatement(mentions, hints.existenz);
    const level = weakerLevel(levelOf(existence.probability), levelOf(position.probability));
    return {
        id,
        name,
        kind: art,
        symbol,
        rights: readRights(recht, mentions),
        east,
        north,
        position,
        positionVerified: evidence.positionVerified,
        existence,
        level,
        origin: originOfPlace(level, mentions),
        mentions,
        ...readResidents(residents?.fields, aussagen.einwohner),
        lord: readLord(mentions, hints.grundherr),
        holder: readHolder(mentions),
    };
}
