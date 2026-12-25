import { EXTENT } from '@urbarium/grid';
import { z } from 'zod';

import { LEVELS } from './level.ts';

/** Only these licences may enter the repository (ADR 0011). */
const LICENCES = ['dl-de/zero-2-0', 'CC-BY-4.0', 'gemeinfrei', 'nur-fakten'] as const;

export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'nur Kleinbuchstaben, Ziffern und Bindestriche');
export const text = z.string().trim().min(1);

/** German copyright lasts until the end of the 70th year after the last contributor died. */
function isPublicDomain(died: number): boolean {
    return died + 70 < new Date().getFullYear();
}

export const sourceSchema = z
    .strictObject({
        title: text,
        year: z.number().int(),
        licence: z.enum(LICENCES),
        /** Year the last contributor with a copyright died, required for "gemeinfrei". */
        died: z.number().int().optional(),
        link: z.url().optional(),
        note: text.optional(),
    })
    .refine(
        ({ licence, died }) => licence !== 'gemeinfrei' || (died !== undefined && isPublicDomain(died)),
        'gemeinfrei braucht „died“, und das muss mehr als 70 Jahre her sein'
    );

/** A right that a place was given or had, for example the one of a town (ADR 0018). */
export const rightSchema = z.enum(['stadt', 'oberhof']);

/** A year as in the title of a mention. */
const mentionTitle = z.string().regex(/^(?:um )?\d+$/, 'ein Jahr in Anführungszeichen, etwa "1276"');
const hints = z.strictObject({ indirect: z.array(mentionTitle).min(1) });

/** "1400" or "um 1400" */
const boundary = z
    .union([z.number().int(), mentionTitle])
    .transform(value => Number(String(value).replace('um ', '')))
    .pipe(z.number().min(500).max(2100));

/** When an assumption holds. Without it, it only holds for the map of 1300 (ADR 0023). */
const validitySchema = z
    .strictObject({ from: boundary.optional(), until: boundary.optional(), reason: text })
    .refine(({ from, until }) => from !== undefined || until !== undefined, 'mindestens „from“ oder „until“ ist nötig')
    .refine(
        ({ from, until }) => from === undefined || until === undefined || from < until,
        '„from“ muss vor „until“ liegen'
    );
export type Validity = z.infer<typeof validitySchema>;

/** The values that depend on the time a map shows (ADR 0023). */
export const periodSchema = z
    .strictObject({
        year: z.number().int(),
        window: z.tuple([z.number().int(), z.number().int()]),
        lateAfter: z.number().int(),
        landUse: z.strictObject({
            woodShare: z.number().min(0).max(1),
            arablePerFarm: z.number().positive(),
            sources: z.array(id).min(1),
        }),
    })
    .refine(
        ({ year, window: [from, to], lateAfter }) => from <= year && year <= to && to <= lateAfter,
        '„year“ muss im „window“ liegen und „lateAfter“ dahinter'
    );

/** What the statements about a place rest on, as far as its mentions do not say it (ADR 0019). */
const statementsSchema = z.strictObject({
    position: z.strictObject({
        ground: z.enum(['bau', 'nachfolger', 'ortskern', 'karte', 'ungefaehr']),
        sources: z.array(id).min(1),
        valid: validitySchema.optional(),
    }),
    residents: z
        .strictObject({
            ground: z.enum(['gezaehlt', 'abgeleitet', 'geschaetzt', 'angenommen']),
            sources: z.array(id),
            valid: validitySchema.optional(),
        })
        .refine(
            ({ ground, sources }) => (ground === 'angenommen') === (sources.length === 0),
            'ohne Quelle ist der Grund „angenommen“, sonst nicht'
        )
        .optional(),
    /** Mentions that only hint at it, for example because they name a family and not its farm. */
    existence: hints.optional(),
    lord: hints.optional(),
});

/** What the words mean is defined in ADR 0026. Its other kinds follow as soon as an entry needs them. */
const kindSchema = z.enum([
    'stadt',
    'dorf',
    'weiler',
    'hof',
    'pfarrkirche',
    'kloster',
    'stift',
    'burg',
    'muehle',
    'rheinzoll',
    'landzoll',
]);
export type PlaceKind = z.infer<typeof kindSchema>;

const start = ({ valid }: { valid: Validity }) => valid.from ?? -Infinity;

/** One word, or one for each time. A place that ends has a last one with "until". */
const kindsSchema = z.union([
    kindSchema.transform(value => [{ value, valid: undefined }]),
    z
        .array(z.strictObject({ value: kindSchema, valid: validitySchema }))
        .min(1)
        .refine(
            kinds =>
                kinds
                    .toSorted((a, b) => start(a) - start(b))
                    .every(
                        (kind, index, all) => index === 0 || (all[index - 1]?.valid.until ?? Infinity) <= start(kind)
                    ),
            'die Zeiten dürfen sich nicht überschneiden'
        ),
]);

/**
 * How closely a source pins something down (ADR 0025): a building, a farm or castle or abbey, a village or town,
 * a parish, or a whole region.
 */
export const RESOLUTIONS = ['bau', 'anlage', 'ort', 'kirchspiel', 'gebiet'] as const;
export type Resolution = (typeof RESOLUTIONS)[number];

export const precisionSchema = z.record(
    mentionTitle,
    z.strictObject({
        resolution: z.enum(RESOLUTIONS),
        from: z.number().int().optional(),
        to: z.number().int().optional(),
    })
);

const headSchema = z.strictObject({
    name: text,
    /** What it is. What it was allowed to be stands in `rights`. */
    kind: kindsSchema,
    /** Why the kind is only assumed, for example because nobody knows the number of farms. */
    kindAssumed: text.optional(),
    rights: z
        .array(
            z.strictObject({
                kind: rightSchema,
                /** Year of the mention that proves it, like "1276" or "um 1290". */
                mention: mentionTitle,
            })
        )
        .default([]),
    statements: statementsSchema,
    /** For every mention: how exact it is in time and space. */
    precision: precisionSchema,
    /** Ornament on the map instead of the usual houses, says nothing about 1300 (ADR 0008). */
    symbol: z.enum(['turm']).optional(),
});

/** A town needs the mention of its right, and starts with it. */
export const placeHeadSchema = headSchema.refine(({ kind, rights }) => {
    const town = kind.find(({ value }) => value === 'stadt');
    const right = rights.find(entry => entry.kind === 'stadt');
    return (town === undefined) === (right === undefined) && (right === undefined || town?.valid !== undefined);
}, 'Art „stadt“ und Recht „stadt“ gehören zusammen, die Art mit dem Jahr, ab dem sie gilt');

export const positionSchema = z.strictObject({
    east: z.coerce.number().min(EXTENT.west).max(EXTENT.east),
    north: z.coerce.number().min(EXTENT.south).max(EXTENT.north),
    level: z.enum(LEVELS),
    reason: text,
    link: z.url().optional(),
});

/** What land can be used for. "obst" stands for orchards and gardens. */
export const usageSchema = z.enum(['wald', 'acker', 'wiese', 'weide', 'obst']);

const RADIUS = { min: 20, max: 2000 } as const;
const radius = z.coerce.number().min(RADIUS.min).max(RADIUS.max);

/** Either a use of the land itself or an activity that a rule translates into one (ADR 0016). */
export const findingHeadSchema = z.union([
    z.strictObject({ name: text, usage: usageSchema, effect: z.enum(['ist', 'ist-nicht']) }),
    z.strictObject({ name: text, activity: id }),
]);

export const findingPositionSchema = z.union([
    z.strictObject({ place: id, radius: radius.optional() }),
    positionSchema.extend({ radius: radius.optional() }),
]);

export const ruleSchema = z.strictObject({
    name: text,
    usage: usageSchema,
    hectares: z.number().positive().max(500),
    radius: radius,
    /** Empty means that the numbers are our own assumption. */
    sources: z.array(id),
});

/** "4" or "3 bis 5" */
const range = z
    .string()
    .regex(/^\d+(?: bis \d+)?$/, 'eine Zahl oder „3 bis 5“')
    .transform((value): [from: number, to: number] => {
        const [from = 0, to = from] = value.split(' bis ').map(Number);
        return [from, to];
    })
    .refine(([from, to]) => from <= to, 'die erste Zahl muss die kleinere sein');

/** People who lived elsewhere, like the priest of a church. Their number belongs to the other place. */
export const residentsElsewhereSchema = z.strictObject({ countedAt: id, reason: text });

export const residentsSchema = z.strictObject({
    households: range,
    householdSize: range.default([5, 7]),
    reason: text,
});

export const lordSchema = z.strictObject({
    name: text,
    kind: z.enum(['stift', 'kloster', 'adel', 'landesherr']),
    dye: z.enum(['madder', 'vermilion', 'woad', 'lapis', 'verdigris']),
    /** One letter on the shield, so nobody has to tell lords apart by colour. */
    sign: z.string().length(1),
});

export const mentionSchema = z.strictObject({
    source: id,
    page: text,
    /** Straight to the page, so that the reviewer need not search (ADR 0010). */
    link: z.url().optional(),
    lord: id.optional(),
    /** Who held the place for the lord. */
    holder: text.optional(),
    dues: text.optional(),
    stillStanding: z.enum(['ja', 'nein']).optional(),
});

const coordinate = z.tuple([
    z.number().min(EXTENT.west).max(EXTENT.east),
    z.number().min(EXTENT.south).max(EXTENT.north),
]);

export const lineSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({
        name: text,
        kind: z.enum(['strasse', 'weg', 'fluss', 'bach']),
        /** Why the course might be right (ADR 0019). */
        ground: z.enum(['ueberrest', 'tal', 'rekonstruktion', 'verlauf', 'annahme']),
        /** From bank to bank in metres, for large rivers. */
        width: z.number().positive().optional(),
        sources: z.array(id).min(1),
        reason: text,
        valid: validitySchema.optional(),
    }),
    geometry: z.strictObject({ type: z.literal('LineString'), coordinates: z.array(coordinate).min(2) }),
});

/** A course that is drawn as a file in data/lines, or one that so far is only known from research (ADR 0027). */
const courseSchema = z.union([
    z.strictObject({ line: id }),
    z.strictObject({ name: text, sources: z.array(id).min(1), reason: text }),
]);

export const roadHeadSchema = z.strictObject({
    name: text,
    /** From one end to the other. The courses of a stretch exclude each other. */
    stretches: z.array(z.strictObject({ name: text, courses: z.array(courseSchema).min(1) })).min(1),
    precision: precisionSchema,
});

/** What a mention of a road or of trade can say. It has no lord and no building. */
export const roadMentionSchema = z.strictObject({ source: id, page: text, link: z.url().optional() });

const ring = z.array(coordinate).min(4);

export const areaSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({
        name: text,
        kind: z.enum(['wald']),
        level: z.enum(LEVELS),
        sources: z.array(id).min(1),
        reason: text,
    }),
    geometry: z.strictObject({ type: z.literal('MultiPolygon'), coordinates: z.array(z.tuple([ring])).min(1) }),
});

/** Where the map leaves the ground of today, because people changed it later (ADR 0021). */
export const terrainSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({
        name: text,
        /** Metres, only for lines like the bank of a railway. */
        width: z.number().positive().optional(),
        ground: z.enum(['umgebung', 'altkarte']),
        sources: z.array(id).min(1),
        reason: text,
        valid: validitySchema.optional(),
    }),
    geometry: z.discriminatedUnion('type', [
        z.strictObject({ type: z.literal('MultiPolygon'), coordinates: z.array(z.tuple([ring])).min(1) }),
        z.strictObject({
            type: z.literal('MultiLineString'),
            coordinates: z.array(z.array(coordinate).min(2)).min(1),
        }),
    ]),
});

export const farmsSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({ name: text, level: z.enum(LEVELS), sources: z.array(id).min(1), reason: text }),
    geometry: z.strictObject({ type: z.literal('MultiPoint'), coordinates: z.array(coordinate).min(1) }),
});

export const yearSchema = z.coerce.number().int().min(500).max(2100);
