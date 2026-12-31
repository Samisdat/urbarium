'use client';

import { styled } from '@linaria/react';
import { useMemo } from 'react';

import { ScenePanel } from '../scene/ScenePanel.tsx';
import { Stage } from '../scene/Stage.tsx';
import { useScene } from '../scene/useScene.ts';
import { useView } from '../scene/useView.ts';
import { AttestedSwitch } from './AttestedSwitch.tsx';
import { EmbroideryDefs } from './Embroidery.tsx';
import { Entries } from './Entries.tsx';
import { Frieze } from './Frieze.tsx';
import { BackContext } from './InfoCard.tsx';
import { LayerSwitches } from './LayerSwitches.tsx';
import { Notes } from './Notes.tsx';
import { SelectedCard } from './SelectedCard.tsx';
import { useSelection } from './useSelection.ts';

import type { Witness } from '../scene/ScenePanel.tsx';
import type { Site } from '../scene/views.ts';
import type { Directory, Spot } from './directory.ts';
import type { Found } from './Entries.tsx';
import type { Selection } from './InfoCard.tsx';
import type { LandShares } from './LandUseNote.tsx';
import type {
    AlmanacEntry,
    Correction,
    Family,
    Line,
    Lord,
    Method,
    Person,
    Place,
    Projection,
    Source,
    Trade,
    Village,
} from '@urbarium/data';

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
    /** The village with a finished scene. */
    site: Site;
    witnesses: readonly Witness[];
    projections: readonly Projection[];
    almanac: readonly AlmanacEntry[];
    villages: readonly Village[];
    /** What every farm of the village grows, gets and gives, in words. */
    supplies: Record<string, readonly string[]>;
    /** Invented people of the village, only to find them. */
    residents: readonly Found[];
    landUse: LandShares;
    places: Place[];
    lines: Line[];
    lords: Record<string, Lord>;
    corrections: readonly Correction[];
    sources: Record<string, Source>;
    trade: readonly Trade[];
    people: readonly Person[];
    families: readonly Family[];
    /** Names and points of all places, also beyond the edge of the map. */
    spots: Record<string, Spot>;
    methods: readonly Pick<Method, 'id' | 'title'>[];
}

export function MapApp(props: MapAppProps) {
    const { landUse, places, lines, corrections, sources, people, families, spots, methods } = props;
    const map = useSelection(places, lines, people);
    const { view, changeView } = useView();
    const isMap = view === 'karte';
    const { scene, hasFailed } = useScene(isMap ? undefined : props.site.id);
    const shown = useMemo(() => new Set(places.map(({ id }) => id)), [places]);
    /** People of a village only live in its scene. */
    const show = (selection: Selection) => {
        if (selection.kind !== 'resident') map.show(selection);
        else {
            changeView('luftbild');
            map.open(selection);
        }
    };
    const directory: Directory = { people, families, spots, shown, sources, open: isMap ? show : map.open };
    const { selected, close } = map;

    return (
        <Layout>
            <EmbroideryDefs />
            <Frieze id="frieze" />
            <Stage
                lines={map.shownLines}
                onChangeView={changeView}
                onSelect={map.open}
                places={map.shownPlaces}
                selected={selected}
                scene={scene}
                showGround={!map.attestedOnly}
                site={props.site}
                target={map.target}
                view={view}
            />
            <Side>
                <Panel inert={selected !== undefined}>
                    <h1>urbarium</h1>
                    <p>Wie es 1303 gewesen sein könnte, mit Belegen von 1250 bis 1350.</p>
                    {!isMap && (
                        <ScenePanel
                            hasFailed={hasFailed}
                            onGo={map.goTo}
                            onSelect={map.open}
                            almanac={props.almanac}
                            scene={scene}
                            sources={sources}
                            attestedOnly={map.attestedOnly}
                            onToggleAttested={map.toggleAttested}
                            view={view}
                            witnesses={props.witnesses}
                        />
                    )}
                    {isMap && (
                        <>
                            <Entries
                                directory={directory}
                                lines={lines}
                                places={places}
                                residents={map.attestedOnly ? [] : props.residents}
                            >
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
                            </Entries>
                            <Notes
                                corrections={corrections}
                                methods={methods}
                                landUse={landUse}
                                sources={sources}
                            />
                        </>
                    )}
                </Panel>
                <BackContext value={map.back}>
                    <SelectedCard
                        {...props}
                        attestedOnly={map.attestedOnly}
                        directory={directory}
                        onClose={close}
                        onGo={map.goTo}
                        scene={scene}
                        selected={selected}
                    />
                </BackContext>
            </Side>
            <Frieze id="frieze-bottom" />
        </Layout>
    );
}
