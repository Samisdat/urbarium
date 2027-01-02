import type { Point } from '@urbarium/grid';

const COMPASS = [
    'östlich',
    'nordöstlich',
    'nördlich',
    'nordwestlich',
    'westlich',
    'südwestlich',
    'südlich',
    'südöstlich',
];

/** Something with a name that people would have told the way by. */
export interface Landmark {
    /** With its preposition, like "am Mettmanner Bach". */
    words: string;
    /** Metres from the farms. */
    distance: number;
}

/** Which way somebody looks from `from` to see `to`, in words. */
export function directionOf(from: Point, to: Point): string {
    const turns = Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4);
    return COMPASS[(Math.round(turns) + 8) % 8] ?? '';
}

/**
 * Names farms after where they lie, because no source names them for 1303. Brooks and roads close by come first, then
 * the nearest places. What is taken already is left to the one that has it.
 */
export function nameFor(houses: string, landmarks: readonly Landmark[], taken: ReadonlySet<string>): string {
    const names = [...taken];
    const found = landmarks
        .toSorted((a, b) => a.distance - b.distance)
        // "Hof westlich von Düssel" next to "Höfe westlich von Düssel" would only confuse.
        .find(({ words }) => !names.some(name => name.endsWith(` ${words}`)));
    if (found === undefined) throw new Error(`no name is left for ${houses}`);
    return `${houses} ${found.words}`;
}

/** The name as an id: small letters without umlauts. */
export const slug = (name: string): string =>
    name
        .toLowerCase()
        .replaceAll('ä', 'ae')
        .replaceAll('ö', 'oe')
        .replaceAll('ü', 'ue')
        .replaceAll('ß', 'ss')
        .replaceAll(/[^a-z0-9]+/g, '-');

const ORDINALS = ['Erster', 'Zweiter', 'Dritter', 'Vierter', 'Fünfter', 'Sechster', 'Siebter', 'Achter'];

/** "Hof" for a single one, "Erster Hof" and "Zweiter Hof" for two. */
export function numbered(kind: string, index: number, count: number): string {
    if (count === 1) return kind;
    const ordinal = ORDINALS[index];
    if (ordinal === undefined) throw new Error(`too many of ${kind} in one place`);
    return `${ordinal} ${kind}`;
}
