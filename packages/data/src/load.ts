import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

import { readPosts } from './blog.ts';
import { addFinding, contradictions, parseFinding, parseRule } from './finding.ts';
import { housesOf, misplacedQuarters, parseQuarter } from './house.ts';
import { levelOf, weakerLevel } from './level.ts';
import { unknownMethods } from './method.ts';
import { originOfLine } from './origin.ts';
import { holds, readPeriod } from './period.ts';
import { parsePlace } from './place.ts';
import { readReview } from './review.ts';
import { linesOfRoads, parseRoad, sourcesOfRoad } from './road.ts';
import { areaSchema, farmsSchema, lineSchema, terrainSchema } from './schema.ts';
import { readSociety } from './society.ts';
import { quotesOutOfBounds, readSources } from './source.ts';
import { disputedStatement, groundStatement } from './statement.ts';
import { parseTrade, unknownPlaces } from './trade.ts';

import type { BlogPost } from './blog.ts';
import type { Findings, Rule } from './finding.ts';
import type { Quarter } from './house.ts';
import type { Person } from './kinship.ts';
import type { Level } from './level.ts';
import type { Lord } from './lord.ts';
import type { Method } from './method.ts';
import type { Origin } from './origin.ts';
import type { Period } from './period.ts';
import type { Family } from './person.ts';
import type { Place } from './place.ts';
import type { IsVerified } from './review.ts';
import type { Road, RoadOfLine } from './road.ts';
import type { ReadAll } from './society.ts';
import type { Source } from './source.ts';
import type { Statement } from './statement.ts';
import type { Trade } from './trade.ts';

export interface Line {
    id: string;
    name: string;
    kind: 'strasse' | 'weg' | 'fluss' | 'bach';
    level: Level;
    origin: Origin;
    /** How likely it ran like this. Nobody checks lines in solarsteinn yet (ADR 0010). */
    course: Statement;
    /** Id of the road it is a stretch of, for lines that sources name (ADR 0027). */
    road: string | undefined;
    /** That the road existed. Undefined for rivers and for paths that no source names. */
    existence: Statement | undefined;
    reason: string;
    /** From bank to bank in metres, for large rivers. */
    width?: number | undefined;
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

/** A piece of ground that differs from today's height model. */
export interface Correction {
    id: string;
    name: string;
    reason: string;
    statement: Statement;
}

export interface Dataset {
    period: Period;
    places: Place[];
    lines: Line[];
    /** Roads that sources name (ADR 0027). */
    roads: Road[];
    /** What sources say about trade, shown on the cards of the places it names (ADR 0028). */
    trade: Trade[];
    /** Houses in towns, not on the map yet because nobody knows their coordinates (ADR 0033). */
    quarters: Quarter[];
    /** Everybody named in the time of the map, with their ties (ADR 0030). */
    people: Person[];
    families: Family[];
    areas: Area[];
    /** Farmsteads as [east, north], only used to estimate the land use (ADR 0015). */
    farms: [number, number][];
    corrections: Correction[];
    /** What sources say about the use of the land (ADR 0016). */
    findings: Findings;
    lords: Record<string, Lord>;
    sources: Record<string, Source>;
    /** Articles on how the map is made (ADR 0031). */
    methods: Method[];
    /** Posts on what happens on the map (ADR 0037). */
    blog: BlogPost[];
    errors: string[];
}

function parseLine(id: string, json: string, period: Period, member: RoadOfLine | undefined): Line[] {
    const { properties, geometry } = lineSchema.parse(JSON.parse(json));
    if (member === undefined && properties.kind === 'strasse') {
        throw new Error('zu einer „strasse“ gehört eine Datei in data/roads, sonst ist es ein „weg“');
    }
    if (member !== undefined && (properties.kind === 'fluss' || properties.kind === 'bach')) {
        throw new Error(`gehört zur Straße „${member.road.id}“, ist aber ein Gewässer`);
    }
    if (!holds(properties.valid, period)) return [];
    const course = disputedStatement(
        groundStatement(properties.ground, properties.sources, true, properties.method),
        member?.courses ?? 1
    );
    const existence = member?.road.existence;
    const ofCourse = levelOf(course.probability);
    const level = existence ? weakerLevel(levelOf(existence.probability), ofCourse) : ofCourse;
    const line: Line = {
        id,
        name: properties.name,
        kind: properties.kind,
        level,
        origin: originOfLine(level, properties.ground),
        course,
        road: member?.road.id,
        existence,
        reason: properties.reason,
        width: properties.width,
        points: geometry.coordinates,
    };
    return [line];
}

function parseArea(id: string, json: string): Area {
    const { properties, geometry } = areaSchema.parse(JSON.parse(json));
    return { id, sources: properties.sources, rings: geometry.coordinates.map(([outer]) => outer) };
}

function parseCorrection(id: string, json: string, period: Period): Correction[] {
    const { properties } = terrainSchema.parse(JSON.parse(json));
    if (!holds(properties.valid, period)) return [];
    const statement = groundStatement(properties.ground, properties.sources, true);
    return [{ id, name: properties.name, reason: properties.reason, statement }];
}

function parseFarms(id: string, json: string) {
    const { properties, geometry } = farmsSchema.parse(JSON.parse(json));
    return { id, sources: properties.sources, points: geometry.coordinates };
}

/** Places that point to a lord or to other people's homes that do not exist. */
const misfitsOf = (places: readonly Place[], lords: Record<string, Lord>): string[] =>
    places.flatMap(({ id, residentsAt, mentions }) => {
        const counted = places.find(place => place.id === residentsAt);
        return [
            ...(residentsAt !== undefined && counted?.residents === undefined
                ? [`${id}: „${residentsAt}“ hat keine Einwohnerzahl, zu der etwas zählen kann`]
                : []),
            ...mentions.flatMap(({ lord }) =>
                lord === undefined || Object.hasOwn(lords, lord) ? [] : [`${id}: Grundherr „${lord}“ gibt es nicht`]
            ),
        ];
    });

/** Every assumption names an article that explains it (ADR 0031). */
const assumptionErrors = (
    period: Period,
    places: readonly Place[],
    rules: readonly Rule[],
    lines: readonly Line[],
    methods: readonly Method[]
) =>
    unknownMethods(
        [
            { id: `periods/${period.year}`, method: period.method },
            ...places.map(({ id, residents }) => ({ id: `places/${id}`, method: residents?.statement.method })),
            ...rules.map(({ id, method }) => ({ id: `rules/${id}`, method })),
            ...lines.map(({ id, course }) => ({ id: `lines/${id}`, method: course.method })),
        ],
        methods
    );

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
    const readAll: ReadAll = (folder, extension, parse) =>
        (existsSync(join(root, folder)) ? readdirSync(join(root, folder)) : []).sort().flatMap(file => {
            try {
                if (extname(file) !== extension) throw new Error(`nur ${extension}-Dateien sind erlaubt`);
                return [parse(file.slice(0, -extension.length), readFileSync(join(root, folder, file), 'utf8'))];
            } catch (error) {
                errors.push(`${folder}/${file}: ${error instanceof Error ? error.message : String(error)}`);
                return [];
            }
        });

    const sources = readSources(readAll, errors);
    const places = readAll('places', '.md', (id, text) =>
        parsePlace(id, text, verifiedIn(`places/${id}.md`), period)
    ).filter(place => place !== undefined);
    const placeExists = (id: string) => existsSync(join(root, `places/${id}.md`));
    const society = readSociety({ readAll, verifiedIn, placeExists, period });
    const { lords, people, families } = society;
    errors.push(...society.errors);
    errors.push(...misfitsOf(places, lords));
    const roads = readAll('roads', '.md', (id, text) => parseRoad(id, text, verifiedIn(`roads/${id}.md`), period));
    const { members, errors: misfits } = linesOfRoads(roads, id => existsSync(join(root, `lines/${id}.geojson`)));
    errors.push(...misfits);
    const lines = readAll('lines', '.geojson', (id, json) => parseLine(id, json, period, members.get(id))).flat();

    const trade = readAll('trade', '.md', (id, text) => parseTrade(id, text, verifiedIn(`trade/${id}.md`)));
    errors.push(...unknownPlaces(trade, placeExists));

    const quarters = readAll('houses', '.md', (id, text) => parseQuarter(id, text, verifiedIn(`houses/${id}.md`)));
    errors.push(...misplacedQuarters(quarters, placeExists));

    const areas = readAll('areas', '.geojson', parseArea);

    const corrections = readAll('terrain', '.geojson', (id, json) => parseCorrection(id, json, period)).flat();

    const farmLists = readAll('farms', '.geojson', parseFarms);

    const rules = readAll('rules', '.md', parseRule);
    const rawFindings = readAll('findings', '.md', (id, text) =>
        parseFinding(id, text, verifiedIn(`findings/${id}.md`))
    );
    const findings: Findings = { usages: [], activities: [] };
    for (const raw of rawFindings) {
        try {
            addFinding(findings, raw, { places, rules, period, placeExists });
        } catch (error) {
            errors.push(`findings/${raw.id}.md: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    errors.push(...contradictions(findings.usages));

    const { methods, blog } = readPosts(readAll);
    errors.push(...assumptionErrors(period, places, rules, lines, methods));
    errors.push(...quotesOutOfBounds([...places, ...rawFindings, ...trade, ...housesOf(quarters)], sources));

    const references = [
        ...period.sources.map(source => ({ id: `periods/${period.year}`, source })),
        ...[...places, ...rawFindings, ...trade, ...housesOf(quarters)].flatMap(({ id, mentions }) =>
            mentions.map(({ source }) => ({ id, source }))
        ),
        ...roads.flatMap(road => sourcesOfRoad(road).map(source => ({ id: road.id, source }))),
        ...[
            ...places.flatMap(({ id, position, residents, churchyard }) => [
                { id, statement: position },
                ...(residents ? [{ id, statement: residents.statement }] : []),
                ...(churchyard ? [{ id, statement: churchyard.statement }] : []),
            ]),
            ...lines.map(({ id, course }) => ({ id, statement: course })),
            ...corrections,
        ].flatMap(({ id, statement }) => statement.references.map(({ source }) => ({ id, source }))),
        ...society.references,
        ...[...areas, ...farmLists, ...rules, ...methods, ...blog].flatMap(entry =>
            entry.sources.map(source => ({ id: entry.id, source }))
        ),
    ];
    for (const { id, source } of references) {
        if (!Object.hasOwn(sources, source)) errors.push(`${id}: Quelle „${source}“ gibt es nicht`);
    }
    const farms = farmLists.flatMap(({ points }) => points);
    return {
        period,
        places,
        lines,
        roads,
        trade,
        quarters,
        people,
        families,
        areas,
        corrections,
        farms,
        findings,
        lords,
        sources,
        methods,
        blog,
        errors,
    };
}
