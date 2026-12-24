import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import matter from 'gray-matter';

import { periodSchema } from './schema.ts';
import { splitSections } from './sections.ts';

import type { Validity } from './schema.ts';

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
    /** Hectares of arable land per farm. */
    arablePerFarm: number;
    sources: string[];
}

/** The first map. Everything without a time was written down for it and says nothing about others. */
const FIRST_YEAR = 1300;

export function readPeriod(root: string, year: number = FIRST_YEAR): Period {
    const name = `zeitschnitte/${year}.md`;
    const file = join(root, name);
    if (!existsSync(file)) throw new Error(`${name} fehlt`);
    const { data, content } = matter(readFileSync(file, 'utf8'));
    const { jahr, fenster, spaet_nach, landnutzung } = periodSchema.parse(data);
    if (jahr !== year) throw new Error(`${name}: „jahr“ ist ${jahr}`);
    if (!splitSections(content).some(({ title, prose }) => title === 'Begründung' && prose !== '')) {
        throw new Error(`${name}: der Abschnitt „Begründung“ fehlt`);
    }
    return {
        year,
        from: fenster[0],
        to: fenster[1],
        lateAfter: spaet_nach,
        woodShare: landnutzung.waldanteil,
        arablePerFarm: landnutzung.hektar_je_hof,
        sources: landnutzung.quellen,
    };
}

/** From the year `ab` on, and no longer in the year `bis`. */
export function holds(validity: Validity | undefined, { year }: Period): boolean {
    if (validity === undefined) return year === FIRST_YEAR;
    return (validity.ab ?? -Infinity) <= year && year < (validity.bis ?? Infinity);
}
