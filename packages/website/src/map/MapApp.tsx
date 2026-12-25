'use client';

import { styled } from '@linaria/react';

import { AttestedSwitch } from './AttestedSwitch.tsx';
import { EmbroideryDefs } from './Embroidery.tsx';
import { EntryList } from './EntryList.tsx';
import { Frieze } from './Frieze.tsx';
import { InfoCard } from './InfoCard.tsx';
import { LayerSwitches } from './LayerSwitches.tsx';
import { LineInfo } from './LineInfo.tsx';
import { MapView } from './MapView.tsx';
import { Notes } from './Notes.tsx';
import { PlaceInfo } from './PlaceInfo.tsx';
import { useSelection } from './useSelection.ts';

import type { LandShares } from './LandUseNote.tsx';
import type { Correction, Line, Lord, Place, Source, Trade } from '@urbarium/data';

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

/** The place for the list and for the card that opens over it. */
const Side = styled.div`
    position: relative;
    min-height: 0;
    border: solid var(--yarn-gilt);
    border-width: 7px 0 0;
    outline: 2.5px solid var(--yarn-iron-gall);
    background: var(--surface-card);
    box-shadow: inset 0 2.5px 0 var(--yarn-iron-gall);

    @media (width >= 800px) {
        border-width: 0 0 0 7px;
        box-shadow: inset 2.5px 0 0 var(--yarn-iron-gall);
    }
`;

const Panel = styled.div`
    height: 100%;
    box-sizing: border-box;
    overflow-y: auto;
    padding: 1rem;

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
    corrections: readonly Correction[];
    sources: Record<string, Source>;
    trade: readonly Trade[];
}

export function MapApp({ landUse, places, lines, corrections, lords, sources, trade }: MapAppProps) {
    const map = useSelection(places, lines);
    const { selected, close } = map;
    const place = selected?.kind === 'place' ? places.find(({ id }) => id === selected.id) : undefined;
    const line = selected?.kind === 'line' ? lines.find(({ id }) => id === selected.id) : undefined;

    return (
        <Layout>
            <EmbroideryDefs />
            <Frieze id="frieze" />
            <MapView
                lines={map.shownLines}
                onSelect={map.open}
                places={map.shownPlaces}
                selected={selected}
                showGround={!map.attestedOnly}
                target={map.target}
            />
            <Side>
                <Panel inert={selected !== undefined}>
                    <h1>urbarium</h1>
                    <p>Düssel und Umgebung um das Jahr 1300</p>
                    <LayerSwitches
                        hidden={map.hidden}
                        lines={lines}
                        onToggle={map.toggleLayer}
                    />
                    <AttestedSwitch
                        checked={map.attestedOnly}
                        lines={lines}
                        onToggle={map.toggleAttested}
                        places={places}
                    />
                    <h2>Orte</h2>
                    <EntryList
                        entries={places}
                        onSelect={map.showPlace}
                    />
                    <h2>Gewässer und Straßen</h2>
                    <EntryList
                        entries={lines}
                        onSelect={map.showLine}
                    />
                    <Notes
                        corrections={corrections}
                        landUse={landUse}
                        sources={sources}
                    />
                </Panel>
                {place && (
                    <InfoCard
                        key={place.id}
                        name={place.name}
                        onClose={close}
                    >
                        <PlaceInfo
                            lords={lords}
                            place={place}
                            places={places}
                            sources={sources}
                            trade={trade.filter(entry => entry.places.includes(place.id))}
                        />
                    </InfoCard>
                )}
                {line && (
                    <InfoCard
                        key={line.id}
                        name={line.name}
                        onClose={close}
                    >
                        <LineInfo
                            line={line}
                            sources={sources}
                        />
                    </InfoCard>
                )}
            </Side>
            <Frieze id="frieze-bottom" />
        </Layout>
    );
}
