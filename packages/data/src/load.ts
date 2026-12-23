import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

import matter from 'gray-matter';

import { addFinding, contradictions, parseFinding, parseRule } from './finding.ts';
import { parsePlace } from './place.ts';
import { readReview } from './review.ts';
import { areaSchema, farmsSchema, lineSchema, lordSchema, sourceSchema } from './schema.ts';

import type { Findings } from './finding.ts';
import type { Level } from './level.ts';
import type { Place } from './place.ts';
import type { IsVerified } from './review.ts';

export interface Line {
    id: string;
    name: string;
    kind: 'strasse' | 'weg' | 'fluss' | 'bach';
    level: Level;
    sources: string[];
    reason: string;
    /** East and north in metres. */
    points: [number, number][];
}

/** Ground that is baked into the tiles, for now only woods. */
export interface Area {
    id: string;
    sources: string[];
    /** Outer rings only, east and north in metres. */
    rings: [number, number][][];
}

export interface Lord {
    name: string;
    kind: 'stift' | 'kloster' | 'adel' | 'landesherr';
    dye: 'madder' | 'vermilion' | 'woad' | 'lapis' | 'verdigris';
    sign: string;
}

export interface Dataset {
    places: Place[];
    lines: Line[];
    areas: Area[];
    /** Farmsteads as [east, north], only used to estimate the land use (ADR 0015). */
    farms: [number, number][];
    /** What sources say about the use of the land (ADR 0016). */
    findings: Findings;
    lords: Record<string, Lord>;
    /** Titles by source id. */
    sources: Record<string, string>;
    errors: string[];
}

function parseLine(id: string, json: string): Line {
    const { properties, geometry } = lineSchema.parse(JSON.parse(json));
    return {
        id,
        name: properties.name,
        kind: properties.art,
        level: properties.stufe,
        sources: properties.quellen,
        reason: properties.begruendung,
        points: geometry.coordinates,
    };
}

function parseArea(id: string, json: string): Area {
    const { properties, geometry } = areaSchema.parse(JSON.parse(json));
    return { id, sources: properties.quellen, rings: geometry.coordinates.map(([outer]) => outer) };
}

/** Reads every source, place, line and area below `root` and collects all problems instead of stopping at the first. */
export function loadDataset(root: string): Dataset {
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
        readAll('quellen', '.md', (id, text) => [id, sourceSchema.parse(matter(text).data).titel] as const)
    );
    const places = readAll('orte', '.md', (id, text) => parsePlace(id, text, verifiedIn(`orte/${id}.md`)));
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
    const lines = readAll('linien', '.geojson', parseLine);

    const areas = readAll('flaechen', '.geojson', parseArea);

    const farmLists = readAll('hoefe', '.geojson', (id, json) => {
        const { properties, geometry } = farmsSchema.parse(JSON.parse(json));
        return { id, sources: properties.quellen, points: geometry.coordinates };
    });

    const rules = readAll('regeln', '.md', parseRule);
    const rawFindings = readAll('befunde', '.md', (id, text) => parseFinding(id, text, verifiedIn(`befunde/${id}.md`)));
    const findings: Findings = { usages: [], activities: [] };
    for (const raw of rawFindings) {
        try {
            addFinding(findings, raw, places, rules);
        } catch (error) {
            errors.push(`befunde/${raw.id}.md: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    errors.push(...contradictions(findings.usages));

    const references = [
        ...[...places, ...rawFindings].flatMap(({ id, mentions }) => mentions.map(({ source }) => ({ id, source }))),
        ...[...lines, ...areas, ...farmLists, ...rules].flatMap(entry =>
            entry.sources.map(source => ({ id: entry.id, source }))
        ),
    ];
    for (const { id, source } of references) {
        if (!Object.hasOwn(sources, source)) errors.push(`${id}: Quelle „${source}“ gibt es nicht`);
    }
    return { places, lines, areas, farms: farmLists.flatMap(({ points }) => points), findings, lords, sources, errors };
}
