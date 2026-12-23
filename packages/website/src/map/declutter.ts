export interface Marker {
    id: string;
    x: number;
    y: number;
    /** Smaller wins. Negative means selected: it always keeps its name. */
    rank: number;
    labelWidth: number;
}

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

const LABEL_HEIGHT = 20;

const byRank = (a: Marker, b: Marker) => a.rank - b.rank || a.id.localeCompare(b.id);
const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const iconBox = ({ x, y }: Marker, size: number): Box => ({
    left: x - size / 2,
    right: x + size / 2,
    top: y - size / 2,
    bottom: y + size / 2,
});

const labelBox = ({ x, y, labelWidth }: Marker, size: number): Box => ({
    left: x - labelWidth / 2,
    right: x + labelWidth / 2,
    top: y + size / 2,
    bottom: y + size / 2 + LABEL_HEIGHT,
});

/**
 * Hides markers that sit closer than `size` to a more important one, so a tap always hits
 * the right place, and markers below the name of the selected one.
 */
export function visibleMarkers(markers: readonly Marker[], size: number): Set<string> {
    const kept: Marker[] = [];
    for (const marker of markers.toSorted(byRank)) {
        const blocked = kept.some(
            other =>
                Math.hypot(other.x - marker.x, other.y - marker.y) < size ||
                (other.rank < 0 && overlaps(iconBox(marker, size), labelBox(other, size)))
        );
        if (!blocked) kept.push(marker);
    }
    return new Set(kept.map(({ id }) => id));
}

/** Of all visible markers, the ones with room for their name: no other marker or name may be in the way. */
export function visibleLabels(markers: readonly Marker[], size: number): Set<string> {
    const icons = markers.map(marker => ({ id: marker.id, box: iconBox(marker, size) }));
    const labels: { id: string; box: Box }[] = [];
    for (const marker of markers.toSorted(byRank)) {
        const box = labelBox(marker, size);
        const blocked = [...icons, ...labels].some(other => other.id !== marker.id && overlaps(box, other.box));
        if (marker.rank < 0 || !blocked) labels.push({ id: marker.id, box });
    }
    return new Set(labels.map(({ id }) => id));
}
