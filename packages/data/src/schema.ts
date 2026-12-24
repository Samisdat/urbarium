import { EXTENT } from '@urbarium/grid';
import { z } from 'zod';

import { LEVELS } from './level.ts';

/** Only these licences may enter the repository (ADR 0011). */
const LICENCES = ['dl-de/zero-2-0', 'CC-BY-4.0', 'gemeinfrei', 'nur-fakten'] as const;

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'nur Kleinbuchstaben, Ziffern und Bindestriche');
const text = z.string().trim().min(1);

/** German copyright lasts until the end of the 70th year after the last contributor died. */
function isPublicDomain(died: number): boolean {
    return died + 70 < new Date().getFullYear();
}

export const sourceSchema = z
    .strictObject({
        titel: text,
        jahr: z.number().int(),
        lizenz: z.enum(LICENCES),
        /** Year the last contributor with a copyright died, required for "gemeinfrei". */
        gestorben: z.number().int().optional(),
        link: z.url().optional(),
        hinweis: text.optional(),
    })
    .refine(
        ({ lizenz, gestorben }) => lizenz !== 'gemeinfrei' || (gestorben !== undefined && isPublicDomain(gestorben)),
        'gemeinfrei braucht „gestorben“, und das muss mehr als 70 Jahre her sein'
    );

/** A right that a place was given or had, for example the one of a town (ADR 0018). */
export const rightSchema = z.enum(['stadt', 'oberhof']);

/** A year as in the title of a mention. */
const mentionTitle = z.string().regex(/^(?:um )?\d+$/, 'ein Jahr in Anführungszeichen, etwa "1276"');
const hints = z.strictObject({ indirekt: z.array(mentionTitle).min(1) });

/** "1400" or "um 1400" */
const boundary = z
    .union([z.number().int(), mentionTitle])
    .transform(value => Number(String(value).replace('um ', '')))
    .pipe(z.number().min(500).max(2100));

/** When an assumption holds. Without it, it only holds for the map of 1300 (ADR 0023). */
const validitySchema = z
    .strictObject({ ab: boundary.optional(), bis: boundary.optional(), begruendung: text })
    .refine(({ ab, bis }) => ab !== undefined || bis !== undefined, 'mindestens „ab“ oder „bis“ ist nötig')
    .refine(({ ab, bis }) => ab === undefined || bis === undefined || ab < bis, '„ab“ muss vor „bis“ liegen');
export type Validity = z.infer<typeof validitySchema>;

/** The values that depend on the time a map shows (ADR 0023). */
export const periodSchema = z
    .strictObject({
        jahr: z.number().int(),
        fenster: z.tuple([z.number().int(), z.number().int()]),
        spaet_nach: z.number().int(),
        landnutzung: z.strictObject({
            waldanteil: z.number().min(0).max(1),
            hektar_je_hof: z.number().positive(),
            quellen: z.array(id).min(1),
        }),
    })
    .refine(
        ({ jahr, fenster: [from, to], spaet_nach }) => from <= jahr && jahr <= to && to <= spaet_nach,
        '„jahr“ muss im „fenster“ liegen und „spaet_nach“ dahinter'
    );

/** What the statements about a place rest on, as far as its mentions do not say it (ADR 0019). */
const statementsSchema = z.strictObject({
    lage: z.strictObject({
        grund: z.enum(['bau', 'nachfolger', 'ortskern', 'karte', 'ungefaehr']),
        quellen: z.array(id).min(1),
        zeit: validitySchema.optional(),
    }),
    einwohner: z
        .strictObject({
            grund: z.enum(['gezaehlt', 'abgeleitet', 'geschaetzt', 'angenommen']),
            quellen: z.array(id),
            zeit: validitySchema.optional(),
        })
        .refine(
            ({ grund, quellen }) => (grund === 'angenommen') === (quellen.length === 0),
            'ohne Quelle ist der Grund „angenommen“, sonst nicht'
        )
        .optional(),
    /** Mentions that only hint at it, for example because they name a family and not its farm. */
    existenz: hints.optional(),
    grundherr: hints.optional(),
});

const kindSchema = z.enum(['dorf', 'weiler', 'hof', 'kirche', 'kloster', 'burg', 'muehle']);
export type PlaceKind = z.infer<typeof kindSchema>;

const start = ({ zeit }: { zeit: Validity }) => zeit.ab ?? -Infinity;

/** One word, or one for each time. A place that ends has a last one with "bis". */
const kindsSchema = z.union([
    kindSchema.transform(wert => [{ wert, zeit: undefined }]),
    z
        .array(z.strictObject({ wert: kindSchema, zeit: validitySchema }))
        .min(1)
        .refine(
            kinds =>
                kinds
                    .toSorted((a, b) => start(a) - start(b))
                    .every((kind, index, all) => index === 0 || (all[index - 1]?.zeit.bis ?? Infinity) <= start(kind)),
            'die Zeiten dürfen sich nicht überschneiden'
        ),
]);

/**
 * How closely a source pins something down (ADR 0025): a building, a farm or castle or abbey, a village or town,
 * a parish, or a whole region.
 */
export const RESOLUTIONS = ['bau', 'anlage', 'ort', 'kirchspiel', 'gebiet'] as const;
export type Resolution = (typeof RESOLUTIONS)[number];

const precisionSchema = z.record(
    mentionTitle,
    z.strictObject({ raum: z.enum(RESOLUTIONS), von: z.number().int().optional(), bis: z.number().int().optional() })
);

export const placeHeadSchema = z.strictObject({
    name: text,
    /** What it is. What it was allowed to be stands in `recht`. */
    art: kindsSchema,
    recht: z
        .array(
            z.strictObject({
                art: rightSchema,
                /** Year of the mention that proves it, like "1276" or "um 1290". */
                nennung: mentionTitle,
            })
        )
        .default([]),
    aussagen: statementsSchema,
    /** For every mention: how exact it is in time and space. */
    genauigkeit: precisionSchema,
    /** Ornament on the map instead of the usual houses, says nothing about 1300 (ADR 0008). */
    symbol: z.enum(['turm']).optional(),
});

export const positionSchema = z.strictObject({
    Ost: z.coerce.number().min(EXTENT.west).max(EXTENT.east),
    Nord: z.coerce.number().min(EXTENT.south).max(EXTENT.north),
    Stufe: z.enum(LEVELS),
    Begründung: text,
    Link: z.url().optional(),
});

/** What land can be used for. "obst" stands for orchards and gardens. */
export const usageSchema = z.enum(['wald', 'acker', 'wiese', 'weide', 'obst']);

const RADIUS = { min: 20, max: 2000 } as const;
const radius = z.coerce.number().min(RADIUS.min).max(RADIUS.max);

/** Either a use of the land itself or an activity that a rule translates into one (ADR 0016). */
export const findingHeadSchema = z.union([
    z.strictObject({ name: text, nutzung: usageSchema, wirkung: z.enum(['ist', 'ist-nicht']) }),
    z.strictObject({ name: text, taetigkeit: id }),
]);

export const findingPositionSchema = z.union([
    z.strictObject({ Ort: id, Umkreis: radius.optional() }),
    positionSchema.extend({ Umkreis: radius.optional() }),
]);

export const ruleSchema = z.strictObject({
    name: text,
    nutzung: usageSchema,
    hektar: z.number().positive().max(500),
    umkreis: radius,
    /** Empty means that the numbers are our own assumption. */
    quellen: z.array(id),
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
export const residentsElsewhereSchema = z.strictObject({ 'Zählt zu': id, Begründung: text });

export const residentsSchema = z.strictObject({
    Haushalte: range,
    'Personen je Haushalt': range.default([5, 7]),
    Begründung: text,
});

export const lordSchema = z.strictObject({
    name: text,
    art: z.enum(['stift', 'kloster', 'adel', 'landesherr']),
    farbe: z.enum(['madder', 'vermilion', 'woad', 'lapis', 'verdigris']),
    /** One letter on the shield, so nobody has to tell lords apart by colour. */
    zeichen: z.string().length(1),
});

export const mentionSchema = z.strictObject({
    Quelle: id,
    Seite: text,
    /** Straight to the page, so that the reviewer need not search (ADR 0010). */
    Link: z.url().optional(),
    Grundherr: id.optional(),
    /** Who held the place for the lord. */
    Inhaber: text.optional(),
    Abgabe: text.optional(),
    'Steht noch': z.enum(['ja', 'nein']).optional(),
});

const coordinate = z.tuple([
    z.number().min(EXTENT.west).max(EXTENT.east),
    z.number().min(EXTENT.south).max(EXTENT.north),
]);

export const lineSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({
        name: text,
        art: z.enum(['strasse', 'weg', 'fluss', 'bach']),
        /** Why the course might be right (ADR 0019). */
        grund: z.enum(['ueberrest', 'tal', 'verlauf']),
        quellen: z.array(id).min(1),
        begruendung: text,
        zeit: validitySchema.optional(),
    }),
    geometry: z.strictObject({ type: z.literal('LineString'), coordinates: z.array(coordinate).min(2) }),
});

const ring = z.array(coordinate).min(4);

export const areaSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({
        name: text,
        art: z.enum(['wald']),
        stufe: z.enum(LEVELS),
        quellen: z.array(id).min(1),
        begruendung: text,
    }),
    geometry: z.strictObject({ type: z.literal('MultiPolygon'), coordinates: z.array(z.tuple([ring])).min(1) }),
});

/** Where the map leaves the ground of today, because people changed it later (ADR 0021). */
export const terrainSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({
        name: text,
        /** Metres, only for lines like the bank of a railway. */
        breite: z.number().positive().optional(),
        grund: z.enum(['umgebung', 'altkarte']),
        quellen: z.array(id).min(1),
        begruendung: text,
        zeit: validitySchema.optional(),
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
    properties: z.strictObject({ name: text, stufe: z.enum(LEVELS), quellen: z.array(id).min(1), begruendung: text }),
    geometry: z.strictObject({ type: z.literal('MultiPoint'), coordinates: z.array(coordinate).min(1) }),
});

export const yearSchema = z.coerce.number().int().min(500).max(2100);
