import { RESOLUTIONS } from './schema.ts';

import type { Mention } from './mention.ts';
import type { Period } from './period.ts';
import type { placeHeadSchema, Resolution } from './schema.ts';
import type { z } from 'zod';

type Precision = z.infer<typeof placeHeadSchema>['genauigkeit'];

/** Adds to every mention how exact it is. Each needs its entry, so that nobody takes a century for a year (ADR 0025). */
export function withPrecision(mentions: readonly Mention[], precision: Precision): Mention[] {
    const unknown = Object.keys(precision).find(key => !mentions.some(({ title }) => title === key));
    if (unknown !== undefined) throw new Error(`Genauigkeit: die Nennung ${unknown} gibt es nicht`);
    return mentions.map(mention => {
        const { title, year, approximate } = mention;
        const entry = precision[title];
        if (entry === undefined) throw new Error(`Genauigkeit: die Nennung ${title} fehlt`);
        const { raum: resolution, von: from, bis: to } = entry;
        if (!approximate) {
            if (from !== undefined || to !== undefined) throw new Error(`Genauigkeit: ${title} ist schon ein Jahr`);
            return { ...mention, resolution };
        }
        if (from === undefined || to === undefined || from >= to || year < from || year > to) {
            throw new Error(`Genauigkeit: „${title}“ braucht „von“ und „bis“, und das Jahr liegt dazwischen`);
        }
        return { ...mention, from, to, resolution };
    });
}

/** The closest that any source up to the time of the map comes to the place. */
export function bestResolution(mentions: readonly Mention[], { to }: Period): Resolution | undefined {
    const known = mentions.filter(mention => mention.from <= to).map(({ resolution }) => resolution);
    return RESOLUTIONS.find(resolution => known.includes(resolution));
}
