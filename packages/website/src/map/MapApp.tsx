'use client';

import { useMemo } from 'react';

import { EconomyProvider, useEconomyState } from '../economy/useEconomy.ts';
import { Stage } from '../scene/Stage.tsx';
import { useScene } from '../scene/useScene.ts';
import { turnTo, useSite } from '../scene/useSite.ts';
import { useView } from '../scene/useView.ts';
import { Contents } from './Contents.tsx';
import { EmbroideryDefs } from './Embroidery.tsx';
import { Frieze } from './Frieze.tsx';
import { BackContext, Close } from './InfoCard.tsx';
import { Layout, ListHead, Panel, Side } from './layout.ts';
import { SelectedCard } from './SelectedCard.tsx';
import { useList } from './useList.ts';
import { useSelection } from './useSelection.ts';

import type { Ledger } from '../economy/book.ts';
import type { Outlined } from '../economy/region.ts';
import type { Witness } from '../scene/ScenePanel.tsx';
import type { Site } from '../scene/views.ts';
import type { Census } from '../statistics/census.ts';
import type { Directory, Spot } from './directory.ts';
import type { FoundResident } from './Entries.tsx';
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

/** A village with what the page knows about it before the scene is loaded. */
export interface VillageSite extends Site {
    witnesses: readonly Witness[];
    /** What every farm grows, gets and gives, in words. */
    supplies: Record<string, readonly string[]>;
    ledger: Ledger;
    /** Who lives here and what stands here, to be counted. */
    census: Census;
}
export interface MapAppProps {
    /** The villages with a finished scene. */
    sites: readonly [VillageSite, ...VillageSite[]];
    /** Villages that are only computed so far. */
    outlines: readonly Outlined[];
    projections: readonly Projection[];
    almanac: readonly AlmanacEntry[];
    villages: readonly Village[];
    /** Invented people of all villages, only to find them. */
    residents: readonly FoundResident[];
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
    const { site, onSite, onTurn } = useSite(props.sites, view, map.drop);
    const { scene, hasFailed } = useScene(isMap ? undefined : site.id);
    const shown = useMemo(() => new Set(places.map(({ id }) => id)), [places]);
    /** People of a village only live in its scene. */
    const show = (selection: Selection) => {
        if (selection.kind !== 'resident') map.show(selection);
        else {
            turnTo(props.sites, props.residents.find(({ id }) => id === selection.id)?.site);
            changeView('luftbild');
            map.open(selection);
        }
    };
    const directory: Directory = { people, families, spots, shown, sources, open: isMap ? show : map.open };
    const { selected, close } = map;
    const economy = useEconomyState(site, props.outlines, changeView, map.open);
    const { panel, isListOpen, closeList, toggleList } = useList(selected !== undefined, close);
    const isOpen = isListOpen || selected !== undefined;

    return (
        <EconomyProvider value={economy}>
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
                    sites={props.sites}
                    onSite={onSite}
                    onTurn={onTurn}
                    onClose={close}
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
                            site={site}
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
                            supplies={site.supplies}
                        />
                    </BackContext>
                </Side>
                <Frieze id="frieze-bottom" />
            </Layout>
        </EconomyProvider>
    );
}
