import { GRAINS, WAGE } from '@urbarium/data/economy';

import type { Cause } from '@urbarium/data';
import type { ActivityId, AnimalId } from '@urbarium/data/economy';

/** How many grains one seed brings. */
export const HARVESTS = [
    { id: 'schlecht', name: 'schlecht', grains: GRAINS.schlecht },
    { id: 'mittel', name: 'mittel', grains: GRAINS.mittel },
    { id: 'gut', name: 'gut', grains: GRAINS.gut },
] as const;
export type Harvest = (typeof HARVESTS)[number]['id'];

/** The same for every harvest. */
export const forHarvests = <T>(make: (grains: number, harvest: Harvest) => T): Record<Harvest, T> => ({
    schlecht: make(HARVESTS[0].grains, 'schlecht'),
    mittel: make(HARVESTS[1].grains, 'mittel'),
    gut: make(HARVESTS[2].grains, 'gut'),
});

export interface Entry {
    name: string;
    amount: number;
    /** Why it comes or goes. Grain says it with its kind. */
    cause?: Cause | undefined;
    /** Only in the account of the herd. */
    animal?: AnimalId | undefined;
    /** Only in the account of the money, for goods that the house makes itself. */
    sells?: 'vieh' | 'kaese' | undefined;
    /** What it consists of, as far as that is known. */
    parts?: readonly (Entry & { activity: ActivityId })[] | undefined;
}

export type GrainKind =
    | 'ernte'
    | 'lieferung'
    | 'gewerk'
    | 'lohn'
    | 'saat'
    | 'zehnt'
    | 'abgabe'
    | 'zahlung'
    | 'essen'
    | 'pferde'
    | 'schwund';
export interface GrainEntry extends Entry {
    kind: GrainKind;
}

export interface Flow<T extends Entry = Entry> {
    in: readonly T[];
    out: readonly T[];
}

/** Three purses that are kept apart: the village, the farm of the lord and the knights. */
export type Till = 'dorf' | 'hof' | 'ritter';

/** One household with its four accounts. */
export interface Book {
    /** Id of the part in the scene. */
    id: string;
    name: string;
    till: Till;
    /** What kind of house it is, and the key to the reasons of its numbers. */
    house: string;
    rank: string;
    craft?: string;
    isCottage: boolean;
    people: number;
    animals: { pferd: number; rind: number; schwein: number; schaf: number };
    /** Tonnes. Only the grain depends on the harvest. */
    grain: Record<Harvest, Flow<GrainEntry>>;
    herd: Flow;
    /** Pence. */
    money: Flow;
    /** Why this house is there, if it has no scene that says so. */
    why?: Reason;
    /** Pence for the lord of the land. */
    rent: number;
    /** Days of all hands, what they go to, the days of cottagers that the house pays for and those it may ask for. */
    work: { all: number; days: readonly Entry[]; hired: Record<Harvest, number>; service: number };
}

export type Good = 'korn' | 'vieh' | 'geld' | 'arbeit';
export type NodeId = 'zehntherr' | 'hoefe' | 'graf' | 'hof' | 'ritter' | 'dorf' | 'grundherr' | 'weitere' | 'aussen';

export interface Node {
    id: NodeId;
    name: string;
    /** Small print below the name. */
    note: string;
    /** The house whose book opens, or nothing for the village and everybody outside. */
    book?: string;
    isOpen: boolean;
}

/** Something that goes from one to another every year. */
export interface Stream {
    from: NodeId;
    to: NodeId;
    good: Good;
    /** What it is for. */
    what: string;
    cause: Cause;
    /** Tonnes, pence or days. */
    amount: Record<Harvest, number>;
    /** Nobody is known for the other end. */
    isOpen?: boolean;
}

/** What a village has to do with another one. */
export interface Link {
    /** The other village. */
    village: string;
    /** Somebody goes there, or they come from there. */
    isOut: boolean;
    good: Good;
    what: string;
    /** Tonnes or days. */
    amount: Record<Harvest, number>;
    /** On foot, one way. */
    minutes: number;
}

export interface Reason {
    title: string;
    reason: string;
    sources: readonly string[];
}

/** The economy of one village (ADR 0050). */
export interface Ledger {
    village: string;
    /** With what it is, such as „Dorf Düssel“. */
    title: string;
    /** Only computed so far: nobody can see the village in another view (ADR 0051). */
    isOutline: boolean;
    books: readonly Book[];
    nodes: readonly Node[];
    streams: readonly Stream[];
    /** Who works for whom across the borders of the village (ADR 0052). */
    links: readonly Link[];
    /** Days of paid work that cottagers look for outside. */
    open: Record<Harvest, number>;
    /** Why the numbers are what they are, by kind of house. */
    reasons: Readonly<Record<string, readonly Reason[]>>;
}

export const sumOf = (entries: readonly Entry[]) => entries.reduce((total, { amount }) => total + amount, 0);
export const restOf = (flow: Flow) => sumOf(flow.in) - sumOf(flow.out);
/** Days that somebody of this house works for others. */
export const paidDays = ({ grain }: Book, harvest: Harvest) => grainOfKind(grain[harvest], 'lohn') / WAGE;
/** Days that are left, with the help of those who are paid and without the work for others. */
export const freeDays = (book: Book, harvest: Harvest) =>
    book.work.all + book.work.service + book.work.hired[harvest] - sumOf(book.work.days) - paidDays(book, harvest);

/** What a house needs in store for itself. */
export const NEED: readonly GrainKind[] = ['essen', 'pferde', 'schwund'];
const IN: readonly GrainKind[] = ['ernte', 'lieferung', 'gewerk', 'lohn'];
/** Tonnes of one or more kinds, whatever side they stand on. */
export const grainOfKind = (flow: Flow<GrainEntry>, ...kinds: readonly GrainKind[]) =>
    sumOf([...flow.in, ...flow.out].filter(({ kind }) => kinds.includes(kind)));

/** What people and horses need with the tenth that spoils, what is there for it, and what paid work in the village adds. */
export function coverOf({ grain }: Book, harvest: Harvest) {
    const flow = grain[harvest];
    const need = grainOfKind(flow, ...NEED);
    const wage = grainOfKind(flow, 'lohn');
    const have =
        grainOfKind(flow, ...IN.filter(kind => kind !== 'lohn')) -
        sumOf(flow.out.filter(({ kind, name }) => !NEED.includes(kind) && name !== WAGES));
    return { need, have: Math.max(0, have), wage };
}
/** The part of the tithe that a manor passes on. */
export const TITHE_ON = 'Zehnt für das Stift';
/** What a manor does not need in a good or middling year belongs to its lord. */
export const SURPLUS = 'Überschuss für den Grundherrn';
export const grainNamed = ({ out }: Flow<GrainEntry>, wanted: string) => out.filter(({ name }) => name === wanted);
/** Comes last, because nobody pays wages from grain he needs himself. */
export const WAGES = 'Lohn für Kötter';
