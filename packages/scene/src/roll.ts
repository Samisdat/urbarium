import { lotOf } from './lot.ts';

import type { Characters, Tale, Topic, TopicText, Trait, Whom } from './character.ts';
import type { Household, Resident } from './people.ts';
import type { Part } from './thing.ts';

type Lot = () => number;
interface Neighbour {
    person: Resident;
    house: Household;
}
/** The family itself. Their servants are like all others. */
const FAMILY = new Set<string>(['mann', 'frau', 'kind', 'alt']);
export interface Village {
    id: string;
    households: readonly Household[];
    parts: readonly Pick<Part, 'id' | 'rank' | 'host'>[];
    year: number;
    /** Sentences that somebody in another village already tells, as `topic text`. They come only when nothing else fits. */
    elsewhere: ReadonlySet<string>;
}

/** A trait makes a topic this much more or less likely. */
const WEIGHT = 3;
/** The same trait appears at most this often in a village, and nobody appears in more stories of others. */
const REPEATS = 2;
/** Percent of the people whom an event of their time touched. The others only know it happened. */
const TOUCHED = 35;
/** Small children have few traits to choose from, so each one goes as far as it has sentences. */
const repeatsOf = ({ ages, texts }: Trait) => (ages[0] < 4 ? texts.length : REPEATS);
/** Fewest and most topics by age. Whoever rolls something else rolls again. */
const topicsAt = (age: number): readonly [number, number] => (age < 4 ? [1, 2] : age < 14 ? [2, 4] : [2, 5]);

const hundred = (lot: Lot) => Math.floor(lot() * 100) + 1;
const everybody = ({ households }: Village): Neighbour[] =>
    households.flatMap(house => house.residents.map(person => ({ person, house })));

/** Everything rolled so far, to keep the village varied and free of contradictions. */
class Rolled {
    readonly #village: Village;
    readonly #all: Neighbour[];
    readonly #counts = new Map<string, number>();

    constructor(village: Village) {
        this.#village = village;
        this.#all = everybody(village);
        for (const { person } of this.#all) this.count(person);
    }

    count({ traits, tales, event }: Pick<Resident, 'traits' | 'tales' | 'event'>) {
        const told = tales.map(({ topic, text }) => `${topic} ${text}`);
        for (const key of [...traits, ...told, ...(event ? [`${event.id} ${event.text}`] : [])])
            this.#counts.set(key, this.times(key) + 1);
    }

    times(key: string): number {
        return this.#counts.get(key) ?? 0;
    }

    /** A servant of knights lives on the farm of the lord like the others there. */
    #rankOf(house: Neighbour['house']): string {
        const home = this.#village.parts.find(({ id }) => id === house.id);
        return home?.host === undefined ? (home?.rank ?? 'pfarrhof') : 'fronhof';
    }

    suits({ person, house }: Neighbour, { ages, sex, ranks, roles, village }: Whom): boolean {
        const age = this.#village.year - person.born;
        const rank = this.#rankOf(house);
        return (
            age >= ages[0] &&
            age <= ages[1] &&
            (village ?? this.#village.id) === this.#village.id &&
            (sex ?? person.sex) === person.sex &&
            (ranks?.includes(rank) ?? true) &&
            (roles?.includes(person.role) ?? true)
        );
    }

    /** Sentences know knights from others, traits do not. */
    speaksOf(neighbour: Neighbour, whom: Whom): boolean {
        const { person, house } = neighbour;
        const estate = FAMILY.has(person.role) ? house.estate : undefined;
        return whom.estate === estate && this.suits(neighbour, whom);
    }

    isNew(key: string): boolean {
        return !this.#village.elsewhere.has(key);
    }

    /** Whether the family is as the sentence says. */
    has({ person, house }: Neighbour, needs: TopicText['needs']): boolean {
        const children = house.residents.filter(({ role, id }) => role === 'kind' && id !== person.id);
        if (needs === 'herkunft') return person.origin !== undefined;
        if (needs === 'geschwister') return children.some(({ born }) => born < person.born);
        if (needs === 'juengere') return children.some(({ born }) => this.#village.year - born < 4);
        return needs === undefined || children.some(({ born }) => this.#village.year - born < 10);
    }

    /** Somebody from another house who is no relative and shares nothing else with this person yet. */
    others(neighbour: Neighbour, { other }: TopicText): Resident[] {
        if (other === undefined) return [];
        const { person, house } = neighbour;
        return this.#all
            .filter(candidate => {
                const { id, born, sibling, parents, tales } = candidate.person;
                const isFamily = sibling === person.id || person.sibling === id || parents.includes(person.id);
                const isKnown = tales.some(tale => tale.other === person.id);
                return (
                    candidate.house.id !== house.id &&
                    !isFamily &&
                    !person.parents.includes(id) &&
                    !parents.some(parent => person.parents.includes(parent)) &&
                    !isKnown &&
                    Math.abs(born - person.born) <= (other.gap ?? 99) &&
                    this.echoes(id) < REPEATS &&
                    this.speaksOf(candidate, other)
                );
            })
            .map(candidate => candidate.person);
    }

    /** How many stories of others somebody already appears in. */
    echoes(id: string): number {
        return this.#all.flatMap(({ person }) => person.tales).filter(({ other }) => other === id).length;
    }

    spouseOf({ person }: Neighbour): Resident | undefined {
        return this.#all.find(other => other.person.id === person.spouse)?.person;
    }
}

function rollTraits(lot: Lot, neighbour: Neighbour, traits: readonly Trait[], age: number, rolled: Rolled): Trait[] {
    const wanted = age < 7 ? 1 : age < 14 ? 1 + Number(lot() < 0.5) : 2 + Number(lot() < 0.3);
    const found: Trait[] = [];
    for (let attempt = 0; found.length < wanted && attempt < 1000; attempt++) {
        const number = hundred(lot);
        const trait = traits.find(({ roll }) => roll === number);
        if (trait === undefined || found.includes(trait) || rolled.times(trait.id) >= repeatsOf(trait)) continue;
        const isContrary = found.some(({ id, against }) => against.includes(trait.id) || trait.against.includes(id));
        if (!isContrary && rolled.suits(neighbour, trait)) found.push(trait);
    }
    return found;
}

const chanceOf = ({ id, chance }: Topic, traits: readonly Trait[]) =>
    traits.reduce((sum, { more, less }) => {
        if (more.includes(id)) return sum * WEIGHT;
        return less.includes(id) ? sum / WEIGHT : sum;
    }, chance);

/** Rolls once for every topic, like for every skill on a character sheet. */
function rollTales(lot: Lot, neighbour: Neighbour, traits: readonly Trait[], topics: Topic[], rolled: Rolled) {
    const tales: Tale[] = [];
    const bright = new Set<string>();
    const contrary = new Set(
        (rolled.spouseOf(neighbour)?.tales ?? []).flatMap(({ topic }) => contraryTo(topics, topic))
    );
    const partners = new Set<string>();
    for (const topic of topics) {
        const isHit = hundred(lot) <= chanceOf(topic, traits);
        if (!isHit || contrary.has(topic.id)) continue;
        const texts = topic.texts.flatMap(text => {
            const others = rolled.others(neighbour, text).filter(({ id }) => !partners.has(id));
            // A sentence appears once in a village.
            const isFree = rolled.times(`${topic.id} ${text.id}`) === 0;
            const suits = isFree && rolled.speaksOf(neighbour, text) && rolled.has(neighbour, text.needs);
            return suits && (text.other === undefined || others.length > 0) ? [{ id: text.id, others }] : [];
        });
        const unheard = texts.filter(({ id }) => rolled.isNew(`${topic.id} ${id}`));
        const open = unheard.length > 0 ? unheard : texts;
        const text = open[Math.floor(lot() * open.length)];
        if (text === undefined) continue;
        const other = text.others[Math.floor(lot() * text.others.length)]?.id;
        if (other !== undefined) partners.add(other);
        tales.push({ topic: topic.id, text: text.id, ...(other !== undefined && { other }) });
        if (topic.tone === 'hell') bright.add(topic.id);
        for (const id of contraryTo(topics, topic.id)) contrary.add(id);
    }
    return { tales, isBright: bright.size > 0 };
}

const contraryTo = (topics: readonly Topic[], id: string): string[] =>
    topics.flatMap(topic => {
        if (topic.id === id) return topic.against;
        return topic.against.includes(id) ? [topic.id] : [];
    });

function rollPerson(neighbour: Neighbour, { topics, traits }: Characters, year: number, rolled: Rolled) {
    const age = year - neighbour.person.born;
    const [fewest, most] = topicsAt(age);
    const own = rollTraits(lotOf(`${neighbour.person.id} traits`), neighbour, traits, age, rolled);
    for (let attempt = 0; attempt < 5000; attempt++) {
        const lot = lotOf(`${neighbour.person.id} tales ${attempt}`);
        const { tales, isBright } = rollTales(lot, neighbour, own, topics, rolled);
        // Nobody has only misery (ADR 0039).
        if (isBright && tales.length >= fewest && tales.length <= most) return { traits: own, tales };
    }
    throw new Error(`${neighbour.person.id}: no character after 5000 attempts`);
}

/** Whether history touched somebody, and how. A sentence appears once in a village, like with the topics. */
function rollEvent(
    neighbour: Neighbour,
    { events }: Characters,
    rolled: Rolled
): NonNullable<Resident['event']> | null {
    const lot = lotOf(`${neighbour.person.id} event`);
    if (hundred(lot) > TOUCHED) return null;
    const open = events.flatMap(({ id, weight, texts }) => {
        const suited = texts.filter(
            text =>
                rolled.times(`${id} ${text.id}`) === 0 &&
                rolled.isNew(`${id} ${text.id}`) &&
                rolled.speaksOf(neighbour, text) &&
                rolled.has(neighbour, text.needs)
        );
        return suited.length > 0 ? [{ id, weight, suited }] : [];
    });
    let rest = lot() * open.reduce((sum, { weight }) => sum + weight, 0);
    const event = open.find(({ weight }) => (rest -= weight) < 0);
    const text = event?.suited[Math.floor(lot() * event.suited.length)];
    return event === undefined || text === undefined ? null : { id: event.id, text: text.id };
}

/** Rolls traits, tales and an event for everybody who has none. Whoever has some keeps them (ADR 0038). */
export function rollCharacters(village: Village, characters: Characters): Household[] {
    const households = structuredClone([...village.households]);
    const own = { ...village, households };
    const rolled = new Rolled(own);
    for (const neighbour of everybody(own)) {
        const { person } = neighbour;
        if (person.traits.length > 0) continue;
        const { traits, tales } = rollPerson(neighbour, characters, village.year, rolled);
        person.traits = traits.map(({ id }) => id);
        person.tales = tales;
        rolled.count(person);
    }
    for (const neighbour of everybody(own)) {
        const { person } = neighbour;
        if (person.event !== undefined) continue;
        person.event = rollEvent(neighbour, characters, rolled);
        rolled.count({ traits: [], tales: [], event: person.event });
    }
    return households;
}

/** Every sentence these people tell, so the next village gets others. */
export const toldIn = (households: readonly Household[]): Set<string> =>
    new Set(
        households
            .flatMap(({ residents }) => residents)
            .flatMap(({ tales, event }) => [
                ...tales.map(({ topic, text }) => `${topic} ${text}`),
                ...(event ? [`${event.id} ${event.text}`] : []),
            ])
    );
