/** A motif on the map. It stands on (x, y): x is its middle, y its lower edge. */
export interface Marker {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    /** Smaller wins. */
    rank: number;
    labelWidth: number;
}

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

const LABEL_HEIGHT = 24;
/** Motifs may cover each other a little at the edges, like houses in a village. */
const CORE = 0.8;

const byRank = (a: Marker, b: Marker) => a.rank - b.rank || a.id.localeCompare(b.id);
const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const motifBox = ({ x, y, width, height }: Marker): Box => ({
    left: x - (width * CORE) / 2,
    right: x + (width * CORE) / 2,
    top: y - height * CORE,
    bottom: y,
});

const labelBox = ({ x, y, labelWidth }: Marker): Box => ({
    left: x - labelWidth / 2,
    right: x + labelWidth / 2,
    top: y + 1,
    bottom: y + LABEL_HEIGHT,
});

/** Hides markers below more important ones, so a tap always hits the right place. */
export function visibleMarkers(markers: readonly Marker[]): Set<string> {
    const kept: Marker[] = [];
    for (const marker of markers.toSorted(byRank)) {
        const box = motifBox(marker);
        if (!kept.some(other => overlaps(box, motifBox(other)))) kept.push(marker);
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
        if (!blocked) labels.push({ id: marker.id, box });
    }
    return new Set(labels.map(({ id }) => id));
}
