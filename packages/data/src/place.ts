import matter from 'gray-matter';

import { readChurchyard } from './churchyard.ts';
import { readFeasts } from './feast.ts';
import { levelOf, weakerLevel } from './level.ts';
import { readEvidence } from './mention.ts';
import { readOwed } from './obligation.ts';
import { originOfPlace } from './origin.ts';
import { holds } from './period.ts';
import { bestResolution, withPrecision } from './precision.ts';
import { placeHeadSchema, positionSchema, residentsElsewhereSchema, residentsSchema } from './schema.ts';
import { splitSections } from './sections.ts';
import { existenceStatement, groundStatement, lordStatement, yearStatement } from './statement.ts';

import type { Churchyard } from './churchyard.ts';
import type { Feasts, Saint } from './feast.ts';
import type { Level } from './level.ts';
import type { Mention } from './mention.ts';
import type { Due, Service } from './obligation.ts';
import type { Origin } from './origin.ts';
import type { Period } from './period.ts';
import type { PlaceKind, Resolution, rightSchema } from './schema.ts';
import type { Section } from './sections.ts';
import type { Statement } from './statement.ts';
import type { z } from 'zod';

/** Who owned a place or held it, with the mention closest to the year of the map. */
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

export interface Place extends Feasts {
    id: string;
    name: string;
    kind: PlaceKind;
    /** Why the kind is only assumed. Undefined means that a source or an estimate stands behind it. */
    kindAssumed: string | undefined;
    symbol: 'turm' | undefined;
    /** Only rights that the place had by the time of the map. */
    rights: Right[];
    /** Of every time, with their mention. */
    dues: Due[];
    services: Service[];
    east: number;
    north: number;
    position: Statement;
    positionVerified: boolean;
    existence: Statement;
    level: Level;
    origin: Origin;
    mentions: Mention[];
    /** The closest that any source up to the time of the map comes to it (ADR 0025). */
    resolution: Resolution | undefined;
    /** Estimated number of people, always a range (ADR 0017). */
    residents: { range: [from: number, to: number]; statement: Statement } | undefined;
    /** Id of the place that counts the people of this one, for example the village of a church. */
    residentsAt: string | undefined;
    /** Where people were buried, part of the church and no place of its own (ADR 0034). */
    churchyard: Churchyard | undefined;
    /** Id of the lord. Undefined means unknown, never "nobody". */
    lord: Holding | undefined;
    holder: Holding | undefined;
}

/** The mention closest to the year of the map that says something about it. */
function closest(
    mentions: readonly Mention[],
    { year, to }: Period,
    saysIt: (mention: Mention) => boolean
): Mention | undefined {
    return mentions
        .filter(mention => mention.year <= to && saysIt(mention))
        .toSorted((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year))[0];
}

function readLord(mentions: readonly Mention[], hints: readonly string[], period: Period): Holding | undefined {
    const naming = mentions.filter(({ year, lord }) => year <= period.to && lord !== undefined);
    const mention = closest(naming, period, () => true);
    if (mention?.lord === undefined) return undefined;
    return { name: mention.lord, when: mention.title, statement: lordStatement(naming, mention.lord, hints, period) };
}

function readHolder(mentions: readonly Mention[], period: Period): Holding | undefined {
    const mention = closest(mentions, period, ({ holder }) => holder !== undefined);
    if (mention?.holder === undefined) return undefined;
    return { name: mention.holder, when: mention.title, statement: yearStatement(mention) };
}

function mentionOf(title: string, mentions: readonly Mention[], use: string): Mention {
    const [mention, ...others] = mentions.filter(candidate => candidate.title === title);
    if (mention === undefined) throw new Error(`${use}: die Nennung ${title} gibt es nicht`);
    if (others.length > 0) throw new Error(`${use}: die Nennung ${title} ist nicht eindeutig`);
    return mention;
}

const readRights = (
    rights: z.infer<typeof placeHeadSchema>['rights'],
    mentions: readonly Mention[],
    { to }: Period
): Right[] =>
    rights
        .map(({ kind, mention }) => ({ kind, mention: mentionOf(mention, mentions, `Recht „${kind}“`) }))
        .filter(({ mention }) => mention.year <= to)
        .map(({ kind, mention }) => ({ kind, when: mention.title, statement: yearStatement(mention) }));

function countResidents(fields: Record<string, string>): [from: number, to: number] {
    const { households, householdSize: size } = residentsSchema.parse(fields);
    return [households[0] * size[0], households[1] * size[1]];
}

function readResidents(
    fields: Record<string, string> | undefined,
    basis: z.infer<typeof placeHeadSchema>['statements']['residents'],
    period: Period
): Pick<Place, 'residents' | 'residentsAt'> {
    const elsewhere = fields && 'countedAt' in fields ? residentsElsewhereSchema.parse(fields).countedAt : undefined;
    const counted = fields !== undefined && elsewhere === undefined;
    if (counted !== (basis !== undefined)) {
        throw new Error('zu „Einwohner“ gehört im Kopf der Datei „statements: residents“, sonst nicht');
    }
    if (!holds(basis?.valid, period)) return { residents: undefined, residentsAt: undefined };
    if (!counted || basis === undefined) return { residents: undefined, residentsAt: elsewhere };
    // An estimate has nothing to compare with a source, so it needs no verdict (ADR 0010).
    const statement = groundStatement(basis.ground, basis.sources, true, basis.method);
    return { residents: { range: countResidents(fields), statement }, residentsAt: undefined };
}

/** Sections that describe the place itself and are no mentions. Each may stand there once. */
function takeOnce(sections: readonly Section[], title: string): Section | undefined {
    const [section, ...others] = sections.filter(candidate => candidate.title === title);
    if (others.length > 0) throw new Error(`höchstens ein Abschnitt „${title}“ ist erlaubt`);
    return section;
}

/** Undefined means that the place did not exist at the time of the map, or that nobody said anything about it. */
export function parsePlace(
    id: string,
    markdown: string,
    isVerified: (section: string) => boolean,
    period: Period,
    saints: readonly Saint[] = []
): Place | undefined {
    const { data, content } = matter(markdown);
    const head = placeHeadSchema.parse(data);
    const { name, kind: kinds, kindAssumed, symbol, rights, statements, precision } = head;
    const sections = splitSections(content);
    const residents = takeOnce(sections, 'Einwohner');
    const churchyard = takeOnce(sections, 'Kirchhof');
    const patron = takeOnce(sections, 'Patron');
    const dedication = takeOnce(sections, 'Kirchweih');
    const aboutPlace = new Set([residents, churchyard, patron, dedication]);
    const evidence = readEvidence(
        sections.filter(section => !aboutPlace.has(section)),
        isVerified
    );
    const mentions = withPrecision(evidence.mentions, precision);
    const { east, north, level: noted } = positionSchema.parse(evidence.position.fields);
    const hints = { existence: statements.existence?.indirect ?? [], lord: statements.lord?.indirect ?? [] };
    for (const [use, titles] of Object.entries(hints)) for (const title of titles) mentionOf(title, mentions, use);

    const proof = (title: string, use: string) => mentionOf(title, mentions, use);
    const dues = readOwed('Abgaben', head.dues, proof);
    const services = readOwed('Dienste', head.services, proof);

    const position = groundStatement(
        statements.position.ground,
        statements.position.sources,
        evidence.positionVerified
    );
    if (levelOf(position.whenChecked) !== noted) {
        throw new Error(
            `Lage: Grund „${statements.position.ground}“ und Art der Quelle ergeben „${levelOf(position.whenChecked)}“, nicht „${noted}“`
        );
    }
    const kind = kinds.find(({ valid }) => holds(valid, period))?.value;
    if (kind === undefined || !holds(statements.position.valid, period)) return undefined;

    const existence = existenceStatement(mentions, hints.existence, period);
    const level = weakerLevel(levelOf(existence.probability), levelOf(position.probability));
    return {
        id,
        name,
        kind,
        kindAssumed,
        symbol,
        rights: readRights(rights, mentions, period),
        dues,
        services,
        east,
        north,
        position,
        positionVerified: evidence.positionVerified,
        existence,
        level,
        origin: originOfPlace(level, mentions, period),
        mentions,
        resolution: bestResolution(mentions, period),
        ...readResidents(residents?.fields, statements.residents, period),
        churchyard: readChurchyard(churchyard, statements.churchyard, isVerified, period),
        ...readFeasts({ statements, patron, dedication }, saints, isVerified, period),
        lord: readLord(mentions, hints.lord, period),
        holder: readHolder(mentions, period),
    };
}

/** Everything it says that names its sources itself, not in a mention. */
export const statementsOf = ({ position, residents, churchyard, patron, fair }: Place): Statement[] => [
    position,
    ...[residents, churchyard, patron, fair].filter(fact => fact !== undefined).map(({ statement }) => statement),
];
