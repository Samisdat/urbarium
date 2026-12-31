'use client';

import { styled } from '@linaria/react';
import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { Stage } from '../scene/Stage.tsx';
import { useScene } from '../scene/useScene.ts';
import { useView } from '../scene/useView.ts';
import { LIST_BUTTON } from '../scene/ViewSwitch.tsx';
import { Contents } from './Contents.tsx';
import { EmbroideryDefs } from './Embroidery.tsx';
import { Frieze } from './Frieze.tsx';
import { BackContext, Close } from './InfoCard.tsx';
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

    /* On a phone the map has everything until somebody chooses something or asks for the list. */
    grid-template-rows: auto minmax(0, 1fr) auto;
    height: 100dvh;

    &[data-open='true'] {
        grid-template-rows: auto minmax(0, 11fr) minmax(0, 9fr) auto;
    }

    @media (width >= 800px) {
        grid-template-columns: minmax(0, 1fr) 27rem;

        &,
        &[data-open='true'] {
            grid-template-rows: auto minmax(0, 1fr) auto;
        }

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
    border-width: 4px 0 0;
    outline: 2.5px solid var(--yarn-iron-gall);
    background: var(--surface-card);
    box-shadow: inset 0 2.5px 0 var(--yarn-iron-gall);

    @media (width >= 800px) {
        border-width: 0 0 0 7px;
        box-shadow: inset 2.5px 0 0 var(--yarn-iron-gall);
    }

    @media (width < 800px) {
        &[data-open='false'] {
            display: none;
        }
    }
`;

/** Only a phone can close the list, elsewhere it stands beside the map. */
const ListHead = styled.div`
    position: sticky;
    top: 0;
    float: right;

    @media (width >= 800px) {
        display: none;
    }
`;

const Panel = styled.div`
    height: 100%;
    box-sizing: border-box;
    overflow-y: auto;
    padding: 1rem;

    &:focus {
        outline: none;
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

export interface MapAppProps {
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
    const { places, lines, sources, people, families, spots } = props;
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
    const [isListOpen, setListOpen] = useState(false);
    const panel = useRef<HTMLDivElement>(null);
    const isOpen = isListOpen || selected !== undefined;
    const closeList = () => {
        flushSync(() => setListOpen(false));
        document.getElementById(LIST_BUTTON)?.focus();
    };
    const toggleList = () => {
        if (isListOpen && selected === undefined) {
            closeList();
            return;
        }
        // Whoever asks for the list while a card lies over it wants the card gone.
        flushSync(() => setListOpen(true));
        close();
        panel.current?.focus();
    };

    return (
        <Layout data-open={isOpen}>
            <EmbroideryDefs />
            <Frieze id="frieze" />
            <Stage
                isListOpen={isListOpen}
                lines={map.shownLines}
                onToggleList={toggleList}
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
            <Side data-open={isOpen}>
                <Panel
                    ref={panel}
                    inert={selected !== undefined}
                    onKeyDown={event => {
                        if (event.key === 'Escape') closeList();
                    }}
                    tabIndex={-1}
                >
                    <ListHead>
                        <Close
                            aria-label="Liste schließen"
                            onClick={closeList}
                            type="button"
                        >
                            ×
                        </Close>
                    </ListHead>
                    <Contents
                        {...props}
                        directory={directory}
                        hasFailed={hasFailed}
                        map={map}
                        scene={scene}
                        view={view}
                    />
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
