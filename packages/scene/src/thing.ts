import { z } from 'zod';

import { id, point } from './basics.ts';
import { zoneSchema } from './furlong.ts';

import type { Position } from './basics.ts';
import type { Characters } from './character.ts';
import type { Furlong } from './furlong.ts';
import type { Ground } from './ground.ts';
import type { Household, Trade } from './people.ts';

export type { Position } from './basics.ts';

/** How we know of a thing. Only the plan shows it (ADR 0040). */
const ORIGINS = ['belegt', 'erschlossen', 'ergaenzt'] as const;
export type Origin = (typeof ORIGINS)[number];

/** What stands on a box of its own. */
export const BUILDINGS = [
    'langhaus',
    'turm',
    'wohnstallhaus',
    'pfarrhaus',
    'herrenhaus',
    'scheune',
    'stall',
    'speicher',
    'steinspeicher',
    'schuppen',
    'muehle',
    'schmiede',
] as const;
/** Open ground. It lies under everything else and never takes the place of a thing. */
export const GROUNDS = ['hofplatz', 'kirchhof'] as const;
/** Small things that no source names. They never appear in the plan (step 19). */
export const TRIFLES = [
    'brunnen',
    'misthaufen',
    'backofen',
    'bienenstand',
    'karren',
    'holzstapel',
    'garbenhaufen',
    'huhn',
    'gans',
    'rind',
    'pferd',
    'schwein',
    'ferkel',
    'schaf',
    'kalkhaufen',
    'schlackenhaufen',
    'hirte',
    'koehlerhuette',
    'holzkohle',
    'koehler',
] as const;

const KINDS = [
    ...BUILDINGS,
    ...GROUNDS,
    ...TRIFLES,
    'apsis',
    'garten',
    'graben',
    'bruecke',
    'furt',
    'wehr',
    'zaun',
    'mauer',
    'weg',
    'zugang',
    'bach',
    'fluss',
    'muehlgraben',
    'muehlrad',
    'steinbruch',
    'kalkofen',
    'meiler',
    'baum',
    'obstbaum',
    'strauch',
    'grab',
] as const;
export type ThingKind = (typeof KINDS)[number];

const common = {
    id,
    kind: z.enum(KINDS),
    /** Its own name, for brooks and roads. */
    name: z.string().min(1).optional(),
    origin: z.enum(ORIGINS),
    /** Why it is here, for things that rest on a source. */
    reason: z.string().min(1).optional(),
    sources: z.array(id).optional(),
    /** The part of the year in which it is there. Without it, it is there all year (ADR 0043). */
    season: z.strictObject({ from: z.string(), until: z.string() }).optional(),
    /** Metres above the ground: the eaves of a house, the top of everything else. */
    height: z.number().optional(),
};

/** Length and width around a middle, turned against the clock in degrees. */
const boxSchema = z.strictObject({
    ...common,
    at: point,
    angle: z.number(),
    size: z.tuple([z.number().positive(), z.number().positive()]),
    ridge: z.number().optional(),
    /** 0 is a gable, 1 a hipped roof. */
    hip: z.number().min(0).max(1).optional(),
    roof: z.enum(['stroh', 'schiefer', 'schindel']).optional(),
    wall: z.enum(['lehm', 'holz', 'stein']).optional(),
});
const lineSchema = z.strictObject({ ...common, line: z.array(point).min(2), width: z.number().positive() });
const roundSchema = z.strictObject({
    ...common,
    at: point,
    radius: z.number().positive(),
    angle: z.number().optional(),
});

export const thingSchema = z.union([boxSchema, lineSchema, roundSchema]);
export type Box = z.infer<typeof boxSchema>;
export type Line = z.infer<typeof lineSchema>;
export type Round = z.infer<typeof roundSchema>;
export type Thing = Box | Line | Round;

export const isBox = (thing: Thing): thing is Box => 'size' in thing;
export const isLine = (thing: Thing): thing is Line => 'line' in thing;
export const isRound = (thing: Thing): thing is Round => 'radius' in thing;

const RANKS = ['koetter', 'bauer', 'grosser-bauer', 'fronhof'] as const;
export type Rank = (typeof RANKS)[number];

/** A church, a farm or the ways of a village. Each one is a scene of its own, so a change stays small (ADR 0038). */
export const partSchema = z.strictObject({
    id,
    name: z.string().min(1),
    kind: z.enum(['kirche', 'hof', 'pfarrhof', 'rittersitz', 'gewerbe', 'herde', 'umgebung']),
    /** Whether somebody set it or the script drew it by lot. Both stay as they are from then on. */
    by: z.enum(['hand', 'los']),
    /** The place in data/places it belongs to, if a source knows it. */
    place: id.optional(),
    /** The file in data/projections, for what must have been there although no source names it (ADR 0020). */
    projection: id.optional(),
    rank: z.enum(RANKS).optional(),
    /** The farm a family of knights lives on. It has no strips in the fields there and lives on a fief elsewhere. */
    host: id.optional(),
    /** Farms that plough with it, one horse each, because none of them can feed two (ADR 0044). */
    team: z.array(id).min(1).optional(),
    landscape: z.string().optional(),
    reason: z.string().min(1),
    things: z.array(thingSchema),
});
export type Part = z.infer<typeof partSchema>;

/** Where the script puts a farm. */
/** A farm that the script draws, from data/settlements. */
export interface Site {
    id: string;
    name: string;
    at: Position;
    angle: number;
    rank: Rank;
    mirror: boolean;
    fenced: boolean;
    alone: boolean;
    team?: string[] | undefined;
    access: Position[];
    reason: string;
}

/** Where the animals of the whole village graze together. How many there are follows from the farms. */
const herdSchema = z.strictObject({
    id,
    name: z.string().min(1),
    kind: z.enum(['rind', 'schaf', 'schwein']),
    at: point,
    /** Metres from the middle to the edge, along the way they walk and across. */
    reach: z.tuple([z.number().positive(), z.number().positive()]),
    /** Which way most of them walk while they graze, against the clock from the east. */
    heading: z.number(),
    season: z.strictObject({ from: z.string(), until: z.string() }),
    reason: z.string().min(1),
});
export type Herd = z.infer<typeof herdSchema>;

/** What the people of a farm do and how they are called, from data/settlements. */
interface Home {
    id: string;
    trade?: Trade | undefined;
    byname?: string | undefined;
    /** A family of knights lives there, and the wife comes from the seat of another one. */
    estate?: { kind: 'ritter'; family: string; wifeFrom: string } | undefined;
    /** In words, where the usual ones do not fit. */
    work?: { mann?: string | undefined; frau?: string | undefined; knecht?: string | undefined } | undefined;
}

/** What the scene of a village adds to its file in data/settlements. */
export const settlementSchema = z.strictObject({
    id,
    name: z.string().min(1),
    /** Year and day the scene shows (ADR 0041, ADR 0043). */
    year: z.number().int(),
    day: z.string(),
    landscape: z.string(),
    bounds: z.strictObject({ west: z.number(), east: z.number(), south: z.number(), north: z.number() }),
    centre: point,
    herds: z.array(herdSchema).default([]),
    /** Where the shared fields lie. */
    zones: z.array(zoneSchema).default([]),
    /** Parishes around that are attested around 1300. Servants and wives come from there. */
    neighbours: z.array(z.string().min(1)).min(1),
    /** Continues the sentence about the number of farms, if one of them lies for itself. */
    outlying: z.string().min(1).optional(),
    /** The largest farm, and what is known about its lord. */
    manor: z.strictObject({ id, lord: z.string().min(1) }).optional(),
    /** Who had the tithe, if a source says so. */
    tithe: z.strictObject({ text: z.string().min(1), source: id, page: z.string().min(1) }).optional(),
});
export type Settlement = z.infer<typeof settlementSchema> & { farms: Site[]; homes: Home[] };

export interface Scene extends Omit<Settlement, 'farms' | 'herds' | 'zones'> {
    parts: Part[];
    furlongs: Furlong[];
    grounds: Ground[];
    households: Household[];
    characters: Characters;
}
