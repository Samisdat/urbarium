'use client';

import { styled } from '@linaria/react';
import { useState } from 'react';

import { LayerSwitches } from './LayerSwitches.tsx';
import { MapView } from './MapView.tsx';
import { PlaceList } from './PlaceList.tsx';

import type { MapTarget } from './MapView.tsx';
import type { Line, Place } from '@urbarium/data';

const Layout = styled.main`
    display: grid;
    grid-template-rows: minmax(0, 3fr) minmax(0, 2fr);
    height: 100dvh;

    @media (width >= 800px) {
        grid-template-columns: minmax(0, 1fr) 24rem;
        grid-template-rows: none;
    }
`;

const Panel = styled.div`
    overflow-y: auto;
    padding: 1rem;
    background: var(--surface-card);
    scroll-padding-top: 0.5rem;

    h1 {
        margin: 0;
        color: var(--ink-madder);
        font-size: 1.75rem;
        line-height: 1.2;
    }

    h2 {
        margin: 0 0 0.25rem;
        font-size: 1.25rem;
    }
`;

interface MapAppProps {
    places: Place[];
    lines: Line[];
    sources: Record<string, string>;
}

export function MapApp({ places, lines, sources }: MapAppProps) {
    const [selected, setSelected] = useState<string>();
    const [target, setTarget] = useState<MapTarget>();
    const [focus, setFocus] = useState<{ id: string }>();
    const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());

    const selectOnMap = (id: string) => {
        setSelected(id);
        setFocus({ id });
    };
    const toggleInList = (id: string) => {
        const place = places.find(candidate => candidate.id === id);
        if (id === selected || place === undefined) {
            setSelected(undefined);
            return;
        }
        setSelected(id);
        setTarget({ id, east: place.east, north: place.north });
    };
    const toggleLayer = (id: string) =>
        setHidden(ids => {
            const next = new Set(ids);
            if (!next.delete(id)) next.add(id);
            return next;
        });

    return (
        <Layout>
            <MapView
                lines={lines.filter(({ id }) => !hidden.has(id))}
                onSelect={selectOnMap}
                places={places}
                selected={selected}
                target={target}
            />
            <Panel>
                <h1>urbarium</h1>
                <p>Düssel und Umgebung um 1300. Gepunktet ist vermutet, eine Kontur ist erschlossen.</p>
                <LayerSwitches
                    hidden={hidden}
                    lines={lines}
                    onToggle={toggleLayer}
                />
                <h2>Orte</h2>
                <PlaceList
                    focus={focus}
                    onToggle={toggleInList}
                    places={places}
                    selected={selected}
                    sources={sources}
                />
                <p>
                    <small>
                        Gelände: Geobasis NRW. Südlich von Düssel und Schöller liegen heute Steinbrüche, das Gelände ist
                        dort geschätzt.
                    </small>
                </p>
            </Panel>
        </Layout>
    );
}
