import matter from 'gray-matter';

import { connect } from './kinship.ts';
import { lordSchema } from './lord.ts';
import { parseFamily, parsePerson } from './person.ts';

import type { Person } from './kinship.ts';
import type { Lord } from './lord.ts';
import type { Period } from './period.ts';
import type { Family } from './person.ts';

/** Reads every file of a folder and keeps going when one of them is broken. */
export type ReadAll = <T>(folder: string, extension: string, parse: (id: string, text: string) => T) => T[];

interface Reader {
    readAll: ReadAll;
    verifiedIn: (file: string) => (section: string) => boolean;
    placeExists: (id: string) => boolean;
    period: Period;
}

interface Society {
    lords: Record<string, Lord>;
    people: Person[];
    families: Family[];
    /** Every source somebody names, with the entry that names it. */
    references: { id: string; source: string }[];
    errors: string[];
}

/** Lords, families and people, who all point to each other and to places (ADR 0017, 0030). */
export function readSociety({ readAll, verifiedIn, placeExists, period }: Reader): Society {
    const families = readAll('families', '.md', (id, text) => parseFamily(id, text, verifiedIn(`families/${id}.md`)));
    const noted = readAll('people', '.md', (id, text) => parsePerson(id, text, verifiedIn(`people/${id}.md`)));
    const heads = readAll('lords', '.md', (id, text) => ({ id, ...lordSchema.parse(matter(text).data) }));
    const { people, errors } = connect(noted, families, period);

    const wanted = [
        ...heads.map(({ id, family }) => ({ id: `lords/${id}`, family })),
        ...noted.map(({ id, family }) => ({ id: `people/${id}`, family: family?.id })),
        ...families.map(({ id, branchOf }) => ({ id: `families/${id}`, family: branchOf })),
    ];
    for (const { id, family } of wanted) {
        if (family !== undefined && !families.some(known => known.id === family)) {
            errors.push(`${id}: Familie „${family}“ gibt es nicht`);
        }
    }
    const named = [...noted, ...families];
    for (const { id, mentions } of named) {
        for (const { place } of mentions) {
            if (place !== undefined && !placeExists(place)) errors.push(`${id}: Ort „${place}“ gibt es nicht`);
        }
    }

    const armsOf = (id: string | undefined) => families.find(family => family.id === id)?.arms;
    const lords = Object.fromEntries(
        heads.map(({ id, name, kind, dye, sign, arms, family }): [string, Lord] => [
            id,
            { name, kind, dye, sign, arms: arms ?? armsOf(family), family },
        ])
    );
    const references = [
        ...named.flatMap(({ id, mentions }) => mentions.map(({ source }) => ({ id, source }))),
        ...noted.flatMap(({ id, family, kin }) =>
            [...kin, ...(family ? [family] : [])]
                .flatMap(({ statement }) => statement.references)
                .map(({ source }) => ({ id, source }))
        ),
        ...[...heads, ...families].flatMap(({ id, arms }) => (arms?.sources ?? []).map(source => ({ id, source }))),
    ];
    return { lords, people, families, references, errors };
}
