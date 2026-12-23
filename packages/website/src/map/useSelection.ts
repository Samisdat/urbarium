import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { layerOf } from './LayerSwitches.tsx';

import type { Selection } from './InfoCard.tsx';
import type { LayerId } from './LayerSwitches.tsx';
import type { MapTarget } from './MapView.tsx';
import type { Line, Place } from '@urbarium/data';

/** The point halfway along a line, always on the line itself. */
const middleOf = ({ points }: Line) => points[Math.floor(points.length / 2)];

/** What is open, where the map goes and which layers are hidden. */
export function useSelection(places: readonly Place[], lines: readonly Line[]) {
    const [selected, setSelected] = useState<Selection>();
    const [target, setTarget] = useState<MapTarget>();
    const [hidden, setHidden] = useState<ReadonlySet<LayerId>>(new Set());
    /** What had the focus before the card opened. */
    const opener = useRef<Element>(null);

    const open = (selection: Selection) => {
        if (selected === undefined) opener.current = document.activeElement;
        setSelected(selection);
    };
    const close = () => {
        // The list is inert while the card is open, so it has to be back before it can take the focus.
        flushSync(() => setSelected(undefined));
        if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
    };

    const showPlace = (id: string) => {
        const place = places.find(candidate => candidate.id === id);
        if (place === undefined) return;
        open({ kind: 'place', id });
        setTarget({ east: place.east, north: place.north });
    };
    const showLine = (id: string) => {
        const line = lines.find(candidate => candidate.id === id);
        const middle = line && middleOf(line);
        if (line === undefined || middle === undefined) return;
        open({ kind: 'line', id });
        setTarget({ east: middle[0], north: middle[1] });
        const layer = layerOf(line.kind);
        if (layer !== undefined && hidden.has(layer)) toggleLayer(layer);
    };
    const toggleLayer = (id: LayerId) =>
        setHidden(ids => {
            const next = new Set(ids);
            if (!next.delete(id)) next.add(id);
            return next;
        });

    const shownLines = useMemo(
        () =>
            lines.filter(({ kind }) => {
                const layer = layerOf(kind);
                return layer === undefined || !hidden.has(layer);
            }),
        [hidden, lines]
    );

    return { selected, target, hidden, shownLines, open, close, showPlace, showLine, toggleLayer };
}
