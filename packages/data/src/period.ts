import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import matter from 'gray-matter';
import { z } from 'zod';

import { id } from './schema.ts';
import { splitSections } from './sections.ts';

import type { Validity } from './schema.ts';

/** The values that depend on the time a map shows (ADR 0023). */
const periodSchema = z
    .strictObject({
        year: z.number().int(),
        window: z.tuple([z.number().int(), z.number().int()]),
        lateAfter: z.number().int(),
        landUse: z.strictObject({
            woodShare: z.number().min(0).max(1),
            plainWoodShare: z.number().min(0).max(1),
            arablePerFarm: z.number().positive(),
            sources: z.array(id).min(1),
            /** The article that explains what of it is assumed (ADR 0031). */
            method: id,
        }),
    })
    .refine(
        ({ year, window: [from, to], lateAfter }) => from <= year && year <= to && to <= lateAfter,
        '„year“ muss im „window“ liegen und „lateAfter“ dahinter'
    );

/** The time a map shows, and everything that has to be read differently for another time (ADR 0023). */
export interface Period {
    year: number;
    /** A mention between these years speaks for the map directly. */
    from: number;
    to: number;
    /** Whoever is named only after this year is known from a much later time. */
    lateAfter: number;
    /** Share of woods, between 0 and 1. */
    woodShare: number;
    /** The same for the plain at the Rhine alone. The hills get the rest. */
    plainWoodShare: number;
    /** Hectares of arable land per farm. */
    arablePerFarm: number;
    sources: string[];
    /** The article that explains the assumed part (ADR 0031). */
    method: string;
}

/** The first map. Everything without a time was written down for it and says nothing about others. */
const FIRST_YEAR = 1300;

export function readPeriod(root: string, year: number = FIRST_YEAR): Period {
    const name = `periods/${year}.md`;
    const file = join(root, name);
    if (!existsSync(file)) throw new Error(`${name} fehlt`);
    const { data, content } = matter(readFileSync(file, 'utf8'));
    const { window, landUse, ...period } = periodSchema.parse(data);
    if (period.year !== year) throw new Error(`${name}: „year“ ist ${period.year}`);
    if (!splitSections(content).some(({ title, prose }) => title === 'Begründung' && prose !== '')) {
        throw new Error(`${name}: der Abschnitt „Begründung“ fehlt`);
    }
    return {
        year,
        from: window[0],
        to: window[1],
        lateAfter: period.lateAfter,
        woodShare: landUse.woodShare,
        plainWoodShare: landUse.plainWoodShare,
        arablePerFarm: landUse.arablePerFarm,
        sources: landUse.sources,
        method: landUse.method,
    };
}

/** From the year `from` on, and no longer in the year `until`. */
export function holds(validity: Validity | undefined, { year }: Period): boolean {
    if (validity === undefined) return year === FIRST_YEAR;
    return (validity.from ?? -Infinity) <= year && year < (validity.until ?? Infinity);
}
