import { styled } from '@linaria/react';
import { lazy, Suspense } from 'react';

import { EconomyView } from '../economy/EconomyView.tsx';
import { MapView } from '../map/MapView.tsx';
import { ViewSwitch } from './ViewSwitch.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { MapTarget } from '../map/MapView.tsx';
import type { Sites, ViewId } from './views.ts';
import type { Line, Place } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

/** three.js is large. Whoever never opens this view never loads it. */
const ObliqueView = lazy(async () => {
    const { ObliqueView: component } = await import('./oblique/ObliqueView.tsx');
    return { default: component };
});

const Frame = styled.div`
    position: relative;
    overflow: hidden;
    background: var(--surface-map);
`;

const Waiting = styled.output`
    display: grid;
    height: 100%;
    margin: 0;
    place-items: center;
`;

interface StageProps {
    view: ViewId;
    onChangeView: (view: ViewId) => void;
    sites: Sites;
    onSite: (id: string) => void;
    scene: Scene | undefined;
    places: readonly Place[];
    lines: readonly Line[];
    selected: Selection | undefined;
    showGround: boolean;
    target: MapTarget | undefined;
    onSelect: (selection: Selection) => void;
    isListOpen: boolean;
    onToggleList: () => void;
    /** Turns to another village without a map. */
    onTurn: (site: string) => void;
    onClose: () => void;
}

/** One place, five views of it (ADR 0040 and 0050). */
export function Stage({ view, onChangeView, isListOpen, onToggleList, onTurn, onClose, ...map }: StageProps) {
    const waiting = <Waiting>Die Schrägsicht wird geladen.</Waiting>;
    return (
        <Frame>
            {view === 'wirtschaft' && (
                <EconomyView
                    onSelect={map.onSelect}
                    onClose={onClose}
                    onTurn={onTurn}
                    selected={map.selected}
                    sites={map.sites}
                />
            )}
            {view === 'schraeg' && (
                <Suspense fallback={waiting}>
                    {map.scene === undefined ? (
                        waiting
                    ) : (
                        <ObliqueView
                            onSelect={map.onSelect}
                            scene={map.scene}
                            selected={map.selected}
                            target={map.target}
                        />
                    )}
                </Suspense>
            )}
            {view !== 'schraeg' && view !== 'wirtschaft' && (
                <MapView
                    {...map}
                    key={view}
                    view={view}
                />
            )}
            <ViewSwitch
                isListOpen={isListOpen}
                onChange={onChangeView}
                onToggleList={onToggleList}
                view={view}
            />
        </Frame>
    );
}
