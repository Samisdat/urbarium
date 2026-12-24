import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

import matter from 'gray-matter';

import { addFinding, contradictions, parseFinding, parseRule } from './finding.ts';
import { levelOf } from './level.ts';
import { originOfLine } from './origin.ts';
import { holds, readPeriod } from './period.ts';
import { parsePlace } from './place.ts';
import { readReview } from './review.ts';
import { areaSchema, farmsSchema, lineSchema, lordSchema, sourceSchema, terrainSchema } from './schema.ts';
import { groundStatement } from './statement.ts';

import type { Findings } from './finding.ts';
import type { Level } from './level.ts';
import type { Origin } from './origin.ts';
import type { Period } from './period.ts';
import type { Place } from './place.ts';
import type { IsVerified } from './review.ts';
import type { Statement } from './statement.ts';

export interface Line {
    id: string;
    name: string;
    kind: 'strasse' | 'weg' | 'fluss' | 'bach';
    level: Level;
    origin: Origin;
    /** How likely it ran like this. Nobody checks lines in solarsteinn yet (ADR 0010). */
    course: Statement;
    reason: string;
    /** East and north in metres. */
    points: [number, number][];
}

export interface Source {
    title: string;
    link: string | undefined;
}

/** Ground that is baked into the tiles, for now only woods. */
export interface Area {
    id: string;
    sources: string[];
    /** Outer rings only, east and north in metres. */
    rings: [number, number][][];
}

/** A piece of ground that differs from today's height model. */
export interface Correction {
    id: string;
    name: string;
    reason: string;
    statement: Statement;
}

export interface Lord {
    name: string;
    kind: 'stift' | 'kloster' | 'adel' | 'landesherr';
    dye: 'madder' | 'vermilion' | 'woad' | 'lapis' | 'verdigris';
    sign: string;
}

export interface Dataset {
    period: Period;
    places: Place[];
    lines: Line[];
    areas: Area[];
    /** Farmsteads as [east, north], only used to estimate the land use (ADR 0015). */
    farms: [number, number][];
    corrections: Correction[];
    /** What sources say about the use of the land (ADR 0016). */
    findings: Findings;
    lords: Record<string, Lord>;
    sources: Record<string, Source>;
    errors: string[];
}

function parseLine(id: string, json: string, period: Period): Line[] {
    const { properties, geometry } = lineSchema.parse(JSON.parse(json));
    if (!holds(properties.zeit, period)) return [];
    const course = groundStatement(properties.grund, properties.quellen, true);
    const level = levelOf(course.probability);
    const line: Line = {
        id,
        name: properties.name,
        kind: properties.art,
        level,
        origin: originOfLine(level),
        course,
        reason: properties.begruendung,
        points: geometry.coordinates,
    };
    return [line];
}

function parseArea(id: string, json: string): Area {
    const { properties, geometry } = areaSchema.parse(JSON.parse(json));
    return { id, sources: properties.quellen, rings: geometry.coordinates.map(([outer]) => outer) };
}

function parseCorrection(id: string, json: string, period: Period): Correction[] {
    const { properties } = terrainSchema.parse(JSON.parse(json));
    if (!holds(properties.zeit, period)) return [];
    const statement = groundStatement(properties.grund, properties.quellen, true);
    return [{ id, name: properties.name, reason: properties.begruendung, statement }];
}

/** Reads every source, place, line and area below `root` and collects all problems instead of stopping at the first. */
export function loadDataset(root: string, year?: number): Dataset {
    const period = readPeriod(root, year);
    const errors: string[] = [];
    let isVerified: IsVerified = () => false;
    try {
        isVerified = readReview(join(root, '../.solarsteinn/triage.jsonl'));
    } catch (error) {
        errors.push(`Protokoll von solarsteinn: ${error instanceof Error ? error.message : String(error)}`);
    }
    const verifiedIn = (file: string) => (section: string) => isVerified(file, section);
    const readAll = <T>(folder: string, extension: string, parse: (id: string, text: string) => T): T[] =>
        (existsSync(join(root, folder)) ? readdirSync(join(root, folder)) : []).sort().flatMap(file => {
            try {
                if (extname(file) !== extension) throw new Error(`nur ${extension}-Dateien sind erlaubt`);
                return [parse(file.slice(0, -extension.length), readFileSync(join(root, folder, file), 'utf8'))];
            } catch (error) {
                errors.push(`${folder}/${file}: ${error instanceof Error ? error.message : String(error)}`);
                return [];
            }
        });

    const sources = Object.fromEntries(
        readAll('quellen', '.md', (id, text): [string, Source] => {
            const { titel, link } = sourceSchema.parse(matter(text).data);
            return [id, { title: titel, link }];
        })
    );
    const places = readAll('orte', '.md', (id, text) =>
        parsePlace(id, text, verifiedIn(`orte/${id}.md`), period)
    ).filter(place => place !== undefined);
    const lords = Object.fromEntries(
        readAll('herren', '.md', (id, text): [string, Lord] => {
            const { name, art: kind, farbe: dye, zeichen: sign } = lordSchema.parse(matter(text).data);
            return [id, { name, kind, dye, sign }];
        })
    );
    for (const { id, residentsAt, mentions } of places) {
        const counted = places.find(place => place.id === residentsAt);
        if (residentsAt !== undefined && counted?.residents === undefined) {
            errors.push(`${id}: „${residentsAt}“ hat keine Einwohnerzahl, zu der etwas zählen kann`);
        }
        for (const { lord } of mentions) {
            if (lord !== undefined && !Object.hasOwn(lords, lord))
                errors.push(`${id}: Grundherr „${lord}“ gibt es nicht`);
        }
    }
    const lines = readAll('linien', '.geojson', (id, json) => parseLine(id, json, period)).flat();

    const areas = readAll('flaechen', '.geojson', parseArea);

    const corrections = readAll('gelaende', '.geojson', (id, json) => parseCorrection(id, json, period)).flat();

    const farmLists = readAll('hoefe', '.geojson', (id, json) => {
        const { properties, geometry } = farmsSchema.parse(JSON.parse(json));
        return { id, sources: properties.quellen, points: geometry.coordinates };
    });

    const rules = readAll('regeln', '.md', parseRule);
    const rawFindings = readAll('befunde', '.md', (id, text) => parseFinding(id, text, verifiedIn(`befunde/${id}.md`)));
    const findings: Findings = { usages: [], activities: [] };
    for (const raw of rawFindings) {
        try {
            addFinding(findings, raw, { places, rules, period });
        } catch (error) {
            errors.push(`befunde/${raw.id}.md: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    errors.push(...contradictions(findings.usages));

    const references = [
        ...period.sources.map(source => ({ id: `zeitschnitte/${period.year}`, source })),
        ...[...places, ...rawFindings].flatMap(({ id, mentions }) => mentions.map(({ source }) => ({ id, source }))),
        ...[
            ...places.flatMap(({ id, position, residents }) => [
                { id, statement: position },
                ...(residents ? [{ id, statement: residents.statement }] : []),
            ]),
            ...lines.map(({ id, course }) => ({ id, statement: course })),
            ...corrections,
        ].flatMap(({ id, statement }) => statement.references.map(({ source }) => ({ id, source }))),
        ...[...areas, ...farmLists, ...rules].flatMap(entry => entry.sources.map(source => ({ id: entry.id, source }))),
    ];
    for (const { id, source } of references) {
        if (!Object.hasOwn(sources, source)) errors.push(`${id}: Quelle „${source}“ gibt es nicht`);
    }
    const farms = farmLists.flatMap(({ points }) => points);
    return { period, places, lines, areas, corrections, farms, findings, lords, sources, errors };
}
