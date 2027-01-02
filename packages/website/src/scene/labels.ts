import type { Part, Position, Scene } from '@urbarium/scene';

export interface Label {
    id: string;
    name: string;
    at: Position;
    /** Metres from there to the southern edge, so a name can stand below. */
    reach: number;
    /** A herd is as wide as its name, so the name stays below it from every side. */
    isWide: boolean;
}

export interface Spot {
    left: number;
    top: number;
}

const middle = (values: readonly number[]) => (Math.min(...values) + Math.max(...values)) / 2;

/** The middle of everything that stands in a part of a scene. */
export function middleOf({ things }: Part): Position {
    const spots = things.flatMap(thing => ('at' in thing ? [thing.at] : []));
    return [middle(spots.map(([x]) => x)), middle(spots.map(([, y]) => y))];
}

function reachOf(part: Part, [, north]: Position): number {
    const south = part.things.flatMap(thing => ('line' in thing ? thing.line : [thing.at]).map(([, y]) => y));
    return north - Math.min(...south);
}

/** From far away only church and manor keep their names. */
const FIRST = 2;
const rankOf = ({ id, kind }: Part, manor: string | undefined) => (kind === 'kirche' ? 0 : id === manor ? 1 : FIRST);

/** Farms, church, priest and workshops, without the ways between them. */
export const placesOf = ({ parts, manor }: Pick<Scene, 'parts' | 'manor'>): Part[] =>
    parts.filter(({ kind }) => kind !== 'umgebung').toSorted((a, b) => rankOf(a, manor?.id) - rankOf(b, manor?.id));

/** What no source names says so right at its name (ADR 0020). */
export const nameOf = ({ name, projection }: Part): string =>
    projection === undefined ? name : `${name}, hochgerechnet`;

export const labelsOf = (scene: Scene): Label[] =>
    placesOf(scene).map(part => {
        const at = middleOf(part);
        return { id: part.id, name: nameOf(part), isWide: part.kind === 'herde', at, reach: reachOf(part, at) };
    });

/** Pixels, a little more than the letters really take. */
const LETTER = 8.2;
const PADDING = 14;
const LINE = 20;

/** Which names have room. The first one stays, a later one that would cover it goes. */
export function namesWithRoom(names: readonly { name: string; spot: Spot | undefined }[], isFar = false): boolean[] {
    const kept: { left: number; top: number; half: number }[] = [];
    return names.map(({ name, spot }, index) => {
        if (spot === undefined || (isFar && index >= FIRST)) return false;
        const half = (name.length * LETTER + PADDING) / 2;
        const isFree = kept.every(
            other => Math.abs(other.left - spot.left) > other.half + half || Math.abs(other.top - spot.top) > LINE
        );
        if (isFree) kept.push({ ...spot, half });
        return isFree;
    });
}
