import { church, cottage, emptyShield, hall, place, shield, tenant, tower } from '@urbarium/tiles/embroidery';

import type { Level, Lord, Place } from '@urbarium/data';
import type { Outline } from '@urbarium/tiles/embroidery';

export interface MapMotif {
    markup: string;
    /** Size in drawing units. The motif stands in the middle of its lower edge. */
    width: number;
    height: number;
    /** Where the shield of the lord hangs. */
    shield: readonly [x: number, y: number];
}

/** The outline shows how certain a place is (ADR 0008). */
const OUTLINES: Record<Level, Outline> = { belegt: 'solid', erschlossen: 'dashed', vermutet: 'dotted' };

const hamlet = (outline: Outline): MapMotif => ({
    markup: place(cottage('cream', 'ochre', outline), -26, -8) + place(cottage('buff', 'weld', outline), 26, 0, 0.92),
    width: 114,
    height: 54,
    shield: [-52, -58],
});

const village = (outline: Outline): MapMotif => ({
    markup:
        place(cottage('buff', 'madder', outline), 6, -24, 0.95) +
        place(cottage('cream', 'ochre', outline), -38, -8, 1.05) +
        place(cottage('buff', 'verdigris', outline), 36, 0, 1.05),
    width: 142,
    height: 68,
    shield: [-66, -66],
});

const manor = (outline: Outline): MapMotif => ({
    markup: place(hall(outline), 32, -4) + place(tenant, -66, 0, 1, false),
    width: 208,
    height: 104,
    shield: [32, -108],
});

const castle = (outline: Outline): MapMotif => ({
    markup:
        place(tower(outline), 0, -10) +
        place(cottage('cream', 'ochre', outline), -52, -2, 0.9) +
        place(cottage('buff', 'verdigris', outline), 52, 0, 0.9),
    width: 160,
    height: 138,
    shield: [-60, -76],
});

const parish = (outline: Outline): MapMotif => ({
    markup: place(church(outline), -6, 0),
    width: 122,
    height: 146,
    shield: [32, -96],
});
const farm = (outline: Outline): MapMotif => ({
    markup: cottage('cream', 'ochre', outline),
    width: 64,
    height: 46,
    shield: [-30, -56],
});

const MOTIFS: Record<Place['kind'], (outline: Outline) => MapMotif> = {
    stadt: castle,
    burg: castle,
    kloster: parish,
    kirche: parish,
    dorf: village,
    weiler: hamlet,
    oberhof: manor,
    hof: farm,
    muehle: farm,
};

export function motifOf({ kind, level, symbol }: Pick<Place, 'kind' | 'level' | 'symbol'>): MapMotif {
    return (symbol === 'turm' ? castle : MOTIFS[kind])(OUTLINES[level]);
}

/** Motifs and lines shrink when the map is zoomed out, but much slower than the map. */
export const drawingScale = (scale: number) => Math.min(1.15, Math.max(0.5, Math.sqrt(scale / 0.26)));

/** Shared with the list, so map and list always show the same shield. */
export function shieldOf({ lord }: Place, lords: Record<string, Lord>): string {
    const owner = lord && lords[lord.name];
    return owner === undefined ? emptyShield : shield(owner.dye, owner.sign);
}

/** Steps of five, because the estimate is no better than that. Only a handful is counted one by one. */
const roundPeople = (count: number) => (count < 5 ? count : Math.round(count / 5) * 5);

export const people = ([from, to]: readonly [number, number]) => `${roundPeople(from)}–${roundPeople(to)} Menschen`;
