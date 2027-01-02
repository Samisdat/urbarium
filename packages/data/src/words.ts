import { z } from 'zod';

export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'nur Kleinbuchstaben, Ziffern und Bindestriche');
export const text = z.string().trim().min(1);

/** A year as in the title of a mention. */
export const mentionTitle = z.string().regex(/^(?:um )?\d+$/, 'ein Jahr in Anführungszeichen, etwa "1276"');
