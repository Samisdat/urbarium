'use client';

import { styled } from '@linaria/react';
import { useMemo, useState } from 'react';

import { EmbroideryDefs } from './Embroidery.tsx';
import { Frieze } from './Frieze.tsx';
import { LandUseNote } from './LandUseNote.tsx';
import { LayerSwitches, layerOf } from './LayerSwitches.tsx';
import { MapView } from './MapView.tsx';
import { PeopleNote } from './PeopleNote.tsx';
import { PlaceList } from './PlaceList.tsx';

import type { LandShares } from './LandUseNote.tsx';
import type { LayerId } from './LayerSwitches.tsx';
import type { MapTarget } from './MapView.tsx';
import type { Line, Lord, Place } from '@urbarium/data';

const Layout = styled.main`
    display: grid;
    grid-template-rows: auto minmax(0, 3fr) minmax(0, 2fr) auto;
    height: 100dvh;

    @media (width >= 800px) {
        grid-template-columns: minmax(0, 1fr) 27rem;
        grid-template-rows: auto minmax(0, 1fr) auto;

        > svg {
            grid-column: 1 / -1;
        }
    }
`;

const Panel = styled.div`
    overflow-y: auto;
    padding: 1rem;
    border: solid var(--yarn-gilt);
    border-width: 7px 0 0;
    outline: 2.5px solid var(--yarn-iron-gall);
    background: var(--surface-card);
    box-shadow: inset 0 2.5px 0 var(--yarn-iron-gall);
    scroll-padding-top: 0.5rem;

    @media (width >= 800px) {
        border-width: 0 0 0 7px;
        box-shadow: inset 2.5px 0 0 var(--yarn-iron-gall);
    }

    h1 {
        margin: 0;
        color: var(--ink-vermilion);
        font:
            400 2.1rem/1.2 'Uncial Antiqua',
            Georgia,
            serif;
    }

    h2 {
        margin: 0 0 0.5rem;
        color: var(--ink-madder);
        font:
            400 1.3rem/1.2 'Uncial Antiqua',
            Georgia,
            serif;
    }
`;

interface MapAppProps {
    landUse: LandShares;
    places: Place[];
    lines: Line[];
    lords: Record<string, Lord>;
    sources: Record<string, string>;
}

export function MapApp({ landUse, places, lines, lords, sources }: MapAppProps) {
    const [selected, setSelected] = useState<string>();
    const [target, setTarget] = useState<MapTarget>();
    const [focus, setFocus] = useState<{ id: string }>();
    const [hidden, setHidden] = useState<ReadonlySet<LayerId>>(new Set());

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

    return (
        <Layout>
            <EmbroideryDefs />
            <Frieze id="frieze" />
            <MapView
                lines={shownLines}
                lords={hidden.has('herren') ? undefined : lords}
                onSelect={selectOnMap}
                places={places}
                selected={selected}
                showResidents={!hidden.has('menschen')}
                target={target}
            />
            <Panel>
                <h1>urbarium</h1>
                <p>Düssel und Umgebung um das Jahr 1300</p>
                <LayerSwitches
                    hidden={hidden}
                    lines={lines}
                    onToggle={toggleLayer}
                    places={places}
                />
                <h2>Orte</h2>
                <PlaceList
                    focus={focus}
                    lords={lords}
                    onToggle={toggleInList}
                    places={places}
                    selected={selected}
                    sources={sources}
                />
                <PeopleNote people={landUse.einwohner} />
                <LandUseNote shares={landUse} />
                <p>
                    <small>
                        Der Rand zeigt, wie sicher etwas ist: durchgehend belegt, gestrichelt erschlossen, gepunktet
                        vermutet. Bäume, Hügel, Figuren und die Zeichen auf den Wappen sind Zierde.
                    </small>
                </p>
                <p>
                    <small>
                        Bäche und Wege: nach der Uraufnahme von 1846. Gelände: Geobasis NRW. Südlich von Düssel und
                        Schöller liegen heute Steinbrüche, das Gelände ist dort geschätzt.
                    </small>
                </p>
            </Panel>
            <Frieze id="frieze-bottom" />
        </Layout>
    );
}
