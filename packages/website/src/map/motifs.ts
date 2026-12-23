import { church, cottage, hall, place, tenant, tower } from '@urbarium/tiles/embroidery';

import type { Level, Place } from '@urbarium/data';
import type { Outline } from '@urbarium/tiles/embroidery';

export interface MapMotif {
    markup: string;
    /** Size in drawing units. The motif stands in the middle of its lower edge. */
    width: number;
    height: number;
}

/** The outline shows how certain a place is (ADR 0008). */
const OUTLINES: Record<Level, Outline> = { belegt: 'solid', erschlossen: 'dashed', vermutet: 'dotted' };

const hamlet = (outline: Outline) => ({
    markup: place(cottage('cream', 'ochre', outline), -26, -8) + place(cottage('buff', 'weld', outline), 26, 0, 0.92),
    width: 114,
    height: 54,
});

const village = (outline: Outline) => ({
    markup:
        place(cottage('buff', 'madder', outline), 6, -24, 0.95) +
        place(cottage('cream', 'ochre', outline), -38, -8, 1.05) +
        place(cottage('buff', 'verdigris', outline), 36, 0, 1.05),
    width: 142,
    height: 68,
});

const manor = (outline: Outline) => ({
    markup: place(hall(outline), 32, -4) + place(tenant, -66, 0, 1, false),
    width: 208,
    height: 104,
});

const castle = (outline: Outline) => ({
    markup:
        place(tower(outline), 0, -10) +
        place(cottage('cream', 'ochre', outline), -52, -2, 0.9) +
        place(cottage('buff', 'verdigris', outline), 52, 0, 0.9),
    width: 160,
    height: 138,
});

const parish = (outline: Outline) => ({ markup: place(church(outline), -6, 0), width: 122, height: 146 });
const farm = (outline: Outline) => ({ markup: cottage('cream', 'ochre', outline), width: 64, height: 46 });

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
