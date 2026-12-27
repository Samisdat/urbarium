import {
    drawArms,
    church,
    cottage,
    emptyShield,
    hall,
    place,
    ruin,
    shield,
    synagogue,
    tenant,
    tower,
} from '@urbarium/tiles/embroidery';

import type { Level, Lord, Place } from '@urbarium/data';
import type { Outline } from '@urbarium/tiles/embroidery';

export interface MapMotif {
    markup: string;
    /** Size in drawing units. The motif stands in the middle of its lower edge. */
    width: number;
    height: number;
}

/** The outline shows how certain a place is (ADR 0008). */
const OUTLINES: Record<Level, Outline> = { belegt: 'solid', erschlossen: 'dashed', vermutet: 'dotted' };

const hamlet = (outline: Outline): MapMotif => ({
    markup: place(cottage('cream', outline), -26, -8) + place(cottage('buff', outline), 26, 0, 0.92),
    width: 114,
    height: 54,
});

const village = (outline: Outline): MapMotif => ({
    markup:
        place(cottage('buff', outline), 6, -24, 0.95) +
        place(cottage('cream', outline), -38, -8, 1.05) +
        place(cottage('buff', outline), 36, 0, 1.05),
    width: 142,
    height: 68,
});

const manor = (outline: Outline): MapMotif => ({
    markup: place(hall(outline), 32, -4) + place(tenant, -66, 0, 1, false),
    width: 208,
    height: 104,
});

const castle = (outline: Outline): MapMotif => ({
    markup:
        place(tower(outline), 0, -10) +
        place(cottage('cream', outline), -52, -2, 0.9) +
        place(cottage('buff', outline), 52, 0, 0.9),
    width: 160,
    height: 138,
});

const remains = (outline: Outline): MapMotif => ({ markup: ruin(outline), width: 104, height: 76 });

const parish = (outline: Outline): MapMotif => ({
    markup: place(church(outline), -6, 0),
    width: 122,
    height: 146,
});
const prayerHall = (outline: Outline): MapMotif => ({
    markup: place(synagogue(outline), -6, 0),
    width: 134,
    height: 90,
});
const farm = (outline: Outline): MapMotif => ({
    markup: cottage('cream', outline),
    width: 64,
    height: 46,
});

const MOTIFS: Record<Place['kind'], (outline: Outline) => MapMotif> = {
    burg: castle,
    ruine: remains,
    stadt: castle,
    kloster: parish,
    stift: parish,
    pfarrkirche: parish,
    synagoge: prayerHall,
    dorf: village,
    weiler: hamlet,
    hof: farm,
    muehle: farm,
    rheinzoll: farm,
    landzoll: farm,
    gericht: farm,
    richtstaette: farm,
    bergwerk: farm,
};

export function motifOf({
    kind,
    rights,
    level,
    symbol,
}: Pick<Place, 'kind' | 'rights' | 'level' | 'symbol'>): MapMotif {
    const motif = rights.some(right => right.kind === 'oberhof') ? manor : MOTIFS[kind];
    return (symbol === 'turm' ? castle : motif)(OUTLINES[level]);
}

/** Motifs and lines shrink when the map is zoomed out, but much slower than the map. */
export const drawingScale = (scale: number) => Math.min(1.15, Math.max(0.5, Math.sqrt(scale / 0.26)));

/** The real arms of the lord where they are known, else an invented shield. Empty while nobody knows the lord. */
export function shieldOf({ lord }: Place, lords: Record<string, Lord>): string {
    const owner = lord && lords[lord.name];
    if (owner === undefined) return emptyShield;
    return (owner.arms && drawArms(owner.arms)) ?? shield(owner.dye, owner.sign);
}

/** Steps of five, because the estimate is no better than that. Only a handful is counted one by one. */
const roundPeople = (count: number) => (count < 5 ? count : Math.round(count / 5) * 5);

export const people = ([from, to]: readonly [number, number]) => `${roundPeople(from)}–${roundPeople(to)} Menschen`;
