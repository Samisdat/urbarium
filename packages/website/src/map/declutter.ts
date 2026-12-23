/** A motif on the map. It stands on (x, y): x is its middle, y its lower edge. */
export interface Marker {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    /** Smaller wins. Negative means selected: it is always shown and named. */
    rank: number;
    labelWidth: number;
    labelHeight: number;
}

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

/** Motifs may cover each other a little at the edges, like houses in a village. */
const CORE = 0.8;
const MAX_SHIFT = 90;
const ROUNDS = 30;

const byRank = (a: Marker, b: Marker) => a.rank - b.rank || a.id.localeCompare(b.id);
const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const motifBox = ({ x, y, width, height }: Marker): Box => ({
    left: x - (width * CORE) / 2,
    right: x + (width * CORE) / 2,
    top: y - height * CORE,
    bottom: y,
});

const labelBox = ({ x, y, labelWidth, labelHeight }: Marker, share = 1): Box => ({
    left: x - (labelWidth * share) / 2,
    right: x + (labelWidth * share) / 2,
    top: y + 1,
    bottom: y + labelHeight,
});

/** Moves neighbours apart sideways, so a village, its church and its manor stand next to each other. */
export function spread<T extends Marker>(markers: readonly T[]): T[] {
    const moved = markers
        .toSorted((a, b) => a.x - b.x || a.id.localeCompare(b.id))
        .map(marker => ({ marker, shift: 0 }));
    const at = ({ marker, shift }: (typeof moved)[number]) => motifBox({ ...marker, x: marker.x + shift });
    for (let round = 0; round < ROUNDS; round++) {
        for (const [index, west] of moved.entries()) {
            for (const east of moved.slice(index + 1)) {
                const push = overlaps(at(west), at(east)) ? (at(west).right - at(east).left) / 2 + 0.5 : 0;
                west.shift = Math.max(-MAX_SHIFT, west.shift - push);
                east.shift = Math.min(MAX_SHIFT, east.shift + push);
            }
        }
    }
    return moved.map(({ marker, shift }) => ({ ...marker, x: marker.x + shift }));
}

/** Hides markers below more important ones, so a tap always hits the right place, and below the selected name. */
export function visibleMarkers(markers: readonly Marker[]): Set<string> {
    const kept: Marker[] = [];
    for (const marker of markers.toSorted(byRank)) {
        const box = motifBox(marker);
        const blocked = kept.some(
            other => overlaps(box, motifBox(other)) || (other.rank < 0 && overlaps(box, labelBox(other, CORE * CORE)))
        );
        if (!blocked) kept.push(marker);
    }
    return new Set(kept.map(({ id }) => id));
}

/** Of all visible markers, the ones with room for their name: no other motif or name may be in the way. */
export function visibleLabels(markers: readonly Marker[]): Set<string> {
    const motifs = markers.map(marker => ({ id: marker.id, box: motifBox(marker) }));
    const labels: { id: string; box: Box }[] = [];
    for (const marker of markers.toSorted(byRank)) {
        const box = labelBox(marker);
        const blocked = [...motifs, ...labels].some(other => other.id !== marker.id && overlaps(box, other.box));
        if (marker.rank < 0 || !blocked) labels.push({ id: marker.id, box });
    }
    return new Set(labels.map(({ id }) => id));
}
