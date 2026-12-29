import matter from 'gray-matter';
import { z } from 'zod';

import { daySchema, dayText, placeInYear } from './calendar.ts';
import { id, text } from './schema.ts';
import { groundStatement, withLink } from './statement.ts';

import type { Period } from './period.ts';
import type { placeHeadSchema } from './schema.ts';
import type { Section } from './sections.ts';
import type { Statement } from './statement.ts';

const saintSchema = z.strictObject({ name: text, day: daySchema, sources: z.array(id).min(1) });

/** A saint, or several who share a day. The day stands here once for all churches (ADR 0042). */
export interface Saint extends z.infer<typeof saintSchema> {
    id: string;
}

export const parseSaint = (id: string, markdown: string): Saint => ({
    id,
    ...saintSchema.parse(matter(markdown).data),
});

/** To whom a church is dedicated. */
interface Patron {
    name: string;
    reason: string;
    statement: Statement;
}

/** The yearly feast of a church, on the day of its dedication or else of its patron. */
interface Fair {
    /** For example "29. Mai". */
    day: string;
    /** The year of the map, for which weekday and distance hold. */
    year: number;
    weekday: string;
    /** Days, negative before Easter. */
    afterEaster: number;
    reason: string;
    statement: Statement;
}

export interface Feasts {
    patron: Patron | undefined;
    fair: Fair | undefined;
}

const patronSchema = z.strictObject({ saints: id, reason: text, link: z.url().optional() });
const dedicationSchema = z.strictObject({ day: daySchema, reason: text, link: z.url().optional() });

interface Noted {
    statements: z.infer<typeof placeHeadSchema>['statements'];
    patron: Section | undefined;
    dedication: Section | undefined;
}

function checkPairs({ statements, patron, dedication }: Noted): void {
    if ((patron === undefined) !== (statements.patron === undefined)) {
        throw new Error('zu „Patron“ gehört im Kopf der Datei „statements: patron“, sonst nicht');
    }
    if ((dedication === undefined) !== (statements.dedication === undefined)) {
        throw new Error('zu „Kirchweih“ gehört im Kopf der Datei „statements: dedication“, sonst nicht');
    }
}

export function readFeasts(
    noted: Noted,
    saints: readonly Saint[],
    isVerified: (section: string) => boolean,
    { year }: Period
): Feasts {
    checkPairs(noted);
    const { statements, patron, dedication } = noted;
    const feasts: Feasts = { patron: undefined, fair: undefined };

    if (patron !== undefined && statements.patron !== undefined) {
        const { ground, sources } = statements.patron;
        const { saints: saintId, reason, link } = patronSchema.parse(patron.fields);
        const saint = saints.find(known => known.id === saintId);
        if (saint === undefined) throw new Error(`Patron „${saintId}“ fehlt in data/saints`);
        const verified = isVerified(patron.text);
        feasts.patron = {
            name: saint.name,
            reason,
            statement: withLink(groundStatement(ground, sources, verified), link),
        };
        feasts.fair = {
            day: dayText(saint.day),
            year,
            ...placeInYear(saint.day, year),
            reason: 'Der Tag der Weihe ist unbekannt. Angenommen ist der Festtag des Patrons.',
            statement: groundStatement('patronstag', [...sources, ...saint.sources], verified),
        };
    }
    if (dedication !== undefined && statements.dedication !== undefined) {
        const { ground, sources } = statements.dedication;
        const { day, reason, link } = dedicationSchema.parse(dedication.fields);
        feasts.fair = {
            day: dayText(day),
            year,
            ...placeInYear(day, year),
            reason,
            statement: withLink(groundStatement(ground, sources, isVerified(dedication.text)), link),
        };
    }
    return feasts;
}
