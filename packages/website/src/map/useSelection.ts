import { useCallback, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { layerOf } from './LayerSwitches.tsx';
import { isAttested } from './origins.ts';

import type { Selection } from './InfoCard.tsx';
import type { LayerId } from './LayerSwitches.tsx';
import type { MapTarget } from './MapView.tsx';
import type { Line, Person, Place } from '@urbarium/data';

/** The point halfway along a line, always on the line itself. */
const middleOf = ({ points }: Line) => points[Math.floor(points.length / 2)];

/** Whoever leafs through the fields wants to go back to where they came from, not through every strip. */
const isStep = (from: Selection, to: Selection) =>
    from.kind === 'field' ? to.kind !== 'field' : from.kind !== to.kind || from.id !== to.id;

/** What is open, where the map goes and which layers are hidden. */
export function useSelection(places: readonly Place[], lines: readonly Line[], people: readonly Person[]) {
    const [selected, setSelected] = useState<Selection>();
    /** What was open before, so a card leads back. */
    const [past, setPast] = useState<readonly Selection[]>([]);
    const [target, setTarget] = useState<MapTarget>();
    const [hidden, setHidden] = useState<ReadonlySet<LayerId>>(new Set());
    const [attestedOnly, setAttestedOnly] = useState(false);
    /** What had the focus before the card opened. */
    const opener = useRef<Element>(null);

    const open = (selection: Selection) => {
        if (selected === undefined) opener.current = document.activeElement;
        else if (isStep(selected, selection)) setPast([...past, selected]);
        setSelected(selection);
    };
    const back = () => {
        setSelected(past.at(-1));
        setPast(past.slice(0, -1));
    };
    const close = () => {
        // The list is inert while the card is open, so it has to be back before it can take the focus.
        flushSync(() => setSelected(undefined));
        setPast([]);
        if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
    };

    /** Gone without a trace, because what it was about is out of sight. */
    const drop = useCallback(() => {
        setSelected(undefined);
        setPast([]);
    }, []);

    /** Whoever opens a reconstruction from the list wants to see it on the map. */
    const reveal = (entry: Place | Line) => {
        if (!isAttested(entry)) setAttestedOnly(false);
    };

    const showPlace = (id: string) => {
        const place = places.find(candidate => candidate.id === id);
        if (place === undefined) return;
        open({ kind: 'place', id });
        reveal(place);
        setTarget({ east: place.east, north: place.north });
    };
    const showLine = (id: string) => {
        const line = lines.find(candidate => candidate.id === id);
        const middle = line && middleOf(line);
        if (line === undefined || middle === undefined) return;
        open({ kind: 'line', id });
        reveal(line);
        setTarget({ east: middle[0], north: middle[1] });
        const layer = layerOf(line.kind);
        if (layer !== undefined && hidden.has(layer)) toggleLayer(layer);
    };
    /** The map goes along to the place of the person, if it is on the map. */
    const showPerson = (id: string) => {
        open({ kind: 'person', id });
        const home = people.find(person => person.id === id)?.home;
        const place = places.find(candidate => candidate.id === home?.place);
        if (place !== undefined) setTarget({ east: place.east, north: place.north });
    };
    const show = ({ kind, id }: Selection) => {
        if (kind === 'place') showPlace(id);
        else if (kind === 'line') showLine(id);
        else if (kind === 'person') showPerson(id);
        else open({ kind, id });
    };
    const toggleLayer = (id: LayerId) =>
        setHidden(ids => {
            const next = new Set(ids);
            if (!next.delete(id)) next.add(id);
            return next;
        });

    const shownLines = useMemo(
        () =>
            lines.filter(line => {
                const layer = layerOf(line.kind);
                return (layer === undefined || !hidden.has(layer)) && (!attestedOnly || isAttested(line));
            }),
        [attestedOnly, hidden, lines]
    );

    const shownPlaces = useMemo(() => (attestedOnly ? places.filter(isAttested) : places), [attestedOnly, places]);
    const toggleAttested = () => setAttestedOnly(!attestedOnly);

    return {
        selected,
        target,
        hidden,
        attestedOnly,
        shownLines,
        shownPlaces,
        open,
        /** Moves the map and opens nothing. */
        goTo: setTarget,
        close,
        drop,
        /** Undefined on the first card. */
        back: past.length > 0 ? back : undefined,
        show,
        toggleLayer,
        toggleAttested,
    };
}
