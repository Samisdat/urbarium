import { z } from 'zod';

export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'nur Kleinbuchstaben, Ziffern und Bindestriche');
export const point = z.tuple([z.number(), z.number()]);
/** East and north in metres (EPSG:25832). */
export type Position = z.infer<typeof point>;

/** Work beside the own land. */
export const TRADES = ['schmied', 'mueller', 'hirte', 'kalkbrenner'] as const;
