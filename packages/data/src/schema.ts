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

export const placeHeadSchema = z.strictObject({
    name: text,
    art: z.enum(['stadt', 'dorf', 'weiler', 'oberhof', 'hof', 'muehle', 'kloster', 'kirche', 'burg']),
    /** Ornament on the map instead of the usual houses, says nothing about 1300 (ADR 0008). */
    symbol: z.enum(['turm']).optional(),
});

export const positionSchema = z.strictObject({
    Ost: z.coerce.number().min(EXTENT.west).max(EXTENT.east),
    Nord: z.coerce.number().min(EXTENT.south).max(EXTENT.north),
    Stufe: z.enum(LEVELS),
    Begründung: text,
});

export const mentionSchema = z.strictObject({
    Quelle: id,
    Seite: text,
    Grundherr: id.optional(),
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
        stufe: z.enum(LEVELS),
        quellen: z.array(id).min(1),
        begruendung: text,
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

export const farmsSchema = z.strictObject({
    type: z.literal('Feature'),
    properties: z.strictObject({ name: text, stufe: z.enum(LEVELS), quellen: z.array(id).min(1), begruendung: text }),
    geometry: z.strictObject({ type: z.literal('MultiPoint'), coordinates: z.array(coordinate).min(1) }),
});

export const yearSchema = z.coerce.number().int().min(500).max(2100);
