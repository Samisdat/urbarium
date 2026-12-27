import { TIES } from './person.ts';

import type { Period } from './period.ts';
import type { Family, NotedPerson, PersonMention, Tie } from './person.ts';
import type { Statement } from './statement.ts';

/** Who somebody is to somebody else. The words for man and woman follow later. */
export type Role =
    | 'elternteil'
    | 'kind'
    | 'geschwister'
    | 'ehe'
    | 'schwiegerelternteil'
    | 'schwiegerkind'
    | 'schwager'
    | 'grosselternteil'
    | 'enkel'
    | 'onkel-tante'
    | 'neffe-nichte';

const REVERSE: Record<Role, Role> = {
    elternteil: 'kind',
    kind: 'elternteil',
    geschwister: 'geschwister',
    ehe: 'ehe',
    schwiegerelternteil: 'schwiegerkind',
    schwiegerkind: 'schwiegerelternteil',
    schwager: 'schwager',
    grosselternteil: 'enkel',
    enkel: 'grosselternteil',
    'onkel-tante': 'neffe-nichte',
    'neffe-nichte': 'onkel-tante',
};

type Steps = readonly (readonly [first: Role, second: Role, result: Role])[];

/** Half-brothers count too, because sources hardly ever tell them apart. */
const SIBLINGS: Steps = [
    ['elternteil', 'kind', 'geschwister'],
    ['geschwister', 'geschwister', 'geschwister'],
];

/** The first step from the person, the second from there, and what both make together. */
const STEPS: Steps = [
    ['elternteil', 'elternteil', 'grosselternteil'],
    ['kind', 'kind', 'enkel'],
    ['ehe', 'elternteil', 'schwiegerelternteil'],
    ['kind', 'ehe', 'schwiegerkind'],
    ['ehe', 'geschwister', 'schwager'],
    ['geschwister', 'ehe', 'schwager'],
    ['elternteil', 'geschwister', 'onkel-tante'],
    ['geschwister', 'kind', 'neffe-nichte'],
];

export interface Kin {
    /** Id of the other person. */
    person: string;
    /** What this person is to the other: "schwiegerkind" reads "Schwiegersohn von". */
    role: Role;
    statement: Statement;
    /** What the source says. Undefined if the build worked it out. */
    text: string | undefined;
}

/** Where to find somebody on the map, and how sure the tie is. */
interface Home {
    place: string;
    /** The last two belong to the family, not to the person. */
    relation: Tie | 'stammsitz' | 'familienbesitz';
}

export interface Person extends Omit<NotedPerson, 'kin'> {
    kin: Kin[];
    home: Home | undefined;
}

interface Tied {
    from: string;
    to: string;
    /** Who `to` is, seen from `from`. */
    role: Role;
    statement: Statement;
    text: string | undefined;
}

/** A chain is as weak as its weakest link. */
function chain(first: Statement, second: Statement, via: string): Statement {
    const references = [...first.references, ...second.references];
    return {
        probability: Math.min(first.probability, second.probability),
        whenChecked: Math.min(first.whenChecked, second.whenChecked),
        reason: `Steht so in keiner Quelle, folgt aber über ${via}.`,
        references: references.filter(
            ({ source, link }, index) =>
                references.findIndex(other => other.source === source && other.link === link) === index
        ),
    };
}

/** Adds what follows from two ties, but never where a tie between the two is already known. */
function derive(ties: readonly Tied[], steps: Steps, nameOf: (id: string) => string): Tied[] {
    const known = new Set(ties.map(({ from, to }) => `${from} ${to}`));
    const found = new Map<string, Tied>();
    for (const first of ties) {
        for (const second of ties) {
            if (second.from !== first.to || second.to === first.from) continue;
            const role = steps.find(step => step[0] === first.role && step[1] === second.role)?.[2];
            const key = `${first.from} ${second.to}`;
            if (role === undefined || known.has(key)) continue;
            const statement = chain(first.statement, second.statement, nameOf(first.to));
            if ((found.get(key)?.statement.whenChecked ?? -1) >= statement.whenChecked) continue;
            found.set(key, { from: first.from, to: second.to, role, statement, text: undefined });
        }
    }
    return [...ties, ...found.values()];
}

/** The strongest tie to a place first, and the mention closest to the year of the map. */
function homeOf(mentions: readonly PersonMention[], { year, to }: Period): Home | undefined {
    for (const relation of TIES) {
        const [mention] = mentions
            .filter(candidate => candidate.relation === relation && candidate.year <= to)
            .toSorted((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year));
        if (mention?.place !== undefined) return { place: mention.place, relation };
    }
    return undefined;
}

/** A name that points to a place is weaker than the seat of the family. */
function homeOfPerson(person: NotedPerson, families: readonly Family[], period: Period): Home | undefined {
    const own = homeOf(person.mentions, period);
    if (own !== undefined && own.relation !== 'herkunft') return own;
    const family = families.find(({ id }) => id === person.family?.id);
    const seat = family && homeOf(family.mentions, period);
    if (seat === undefined || seat.relation === 'herkunft') return own ?? seat;
    return { place: seat.place, relation: seat.relation === 'sitz' ? 'stammsitz' : 'familienbesitz' };
}

/** Everybody named in the time of the map, with every tie seen from both sides (ADR 0030). */
export function connect(
    noted: readonly NotedPerson[],
    families: readonly Family[],
    period: Period
): { people: Person[]; errors: string[] } {
    const errors: string[] = [];
    const names = new Map(noted.map(({ id, name }) => [id, name]));
    const nameOf = (id: string) => names.get(id) ?? id;

    const related = new Set(noted.flatMap(({ kin }) => kin.map(({ person }) => person)));
    for (const { id, family, kin, mentions } of noted) {
        const placed = family !== undefined || mentions.some(({ place }) => place !== undefined);
        if (!placed && kin.length === 0 && !related.has(id)) {
            errors.push(`people/${id}: ohne Ort, Familie und Verwandte gehört die Person nicht auf die Karte`);
        }
    }

    const seen = new Set<string>();
    const ties: Tied[] = noted.flatMap(({ id, kin }) =>
        kin.flatMap(({ person, relation, statement, text }) => {
            if (!names.has(person)) errors.push(`people/${id}: Person „${person}“ gibt es nicht`);
            if (person === id) errors.push(`people/${id}: niemand ist mit sich selbst verwandt`);
            const key = [id, person].toSorted().join(' ');
            if (seen.has(key)) errors.push(`people/${id}: die Verwandtschaft mit „${person}“ steht doppelt`);
            seen.add(key);
            return [
                { from: id, to: person, role: relation, statement, text },
                { from: person, to: id, role: REVERSE[relation], statement, text },
            ];
        })
    );
    // Brothers and sisters first, because uncles and in-laws can follow from them.
    const siblings = derive(ties, SIBLINGS, nameOf);
    const all = derive(siblings, STEPS, nameOf);

    const shown = new Set(
        noted
            .filter(({ mentions }) => mentions.some(({ from, to }) => to >= period.from && from <= period.to))
            .map(({ id }) => id)
    );
    const people = noted
        .filter(({ id }) => shown.has(id))
        .map(person => ({
            ...person,
            home: homeOfPerson(person, families, period),
            kin: all
                .filter(({ from, to }) => from === person.id && shown.has(to))
                .map(({ to, role, statement, text }) => ({ person: to, role: REVERSE[role], statement, text })),
        }));
    return { people, errors };
}
