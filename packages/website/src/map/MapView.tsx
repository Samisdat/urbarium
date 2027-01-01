import { styled } from '@linaria/react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { MissingNote } from '../scene/MissingNote.tsx';
import { PlanLegend } from '../scene/PlanLegend.tsx';
import { selectionAt } from '../scene/things.ts';
import { isOnSite, siteNear } from '../scene/views.ts';
import { middleOf, visibleBounds } from './camera.ts';
import { MapLayers } from './MapLayers.tsx';
import { pill } from './pill.ts';
import { startOn, CLOSEST } from './start.ts';
import { useCamera } from './useCamera.ts';

import type { Sites } from '../scene/views.ts';
import type { MapContent } from './MapLayers.tsx';
import type { Position } from '@urbarium/scene';
import type { KeyboardEvent, MouseEvent } from 'react';

const DOUBLE_CLICK_MS = 280;
const KEY_STEP = 90;
const ZOOM_STEP = 1.6;

const Frame = styled.div`
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: var(--surface-map);
`;

/** The linen: a woven pattern that moves with the map but never scales. */
const Surface = styled.div`
    position: absolute;
    inset: 0;
    overflow: hidden;
    background-image:
        repeating-linear-gradient(
            0deg,
            color-mix(in oklab, var(--yarn-ochre) 24%, transparent) 0 1px,
            transparent 1px 3px
        ),
        repeating-linear-gradient(
            90deg,
            color-mix(in oklab, var(--surface-card) 75%, transparent) 0 1px,
            transparent 1px 3px
        );
    background-size: 3px 3px;
    cursor: grab;
    touch-action: none;
    user-select: none;

    &[data-view='luftbild'] {
        background: var(--yarn-verdigris);
    }

    &[data-view='plan'] {
        background: var(--surface-card);
    }

    &:active {
        cursor: grabbing;
    }

    &:focus-visible {
        outline: 4px solid var(--ink-lapis);
        outline-offset: -4px;
    }
`;

const Zoom = styled.div`
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: grid;

    @media (width >= 800px) {
        gap: 8px;

        button {
            width: 44px;
            height: 44px;
            border: 2.5px solid var(--yarn-iron-gall);
            border-radius: 6px;
            background: var(--surface-card);
            box-shadow: inset 0 0 0 2.5px var(--yarn-gilt);
            color: var(--ink-madder);
            font:
                700 26px/1 Almendra,
                Georgia,
                serif;
            cursor: pointer;
        }

        button:focus-visible {
            outline: 3px solid var(--ink-lapis);
            outline-offset: 2px;
        }
    }
`;

export interface MapTarget {
    east: number;
    north: number;
}

interface MapViewProps extends MapContent {
    /** Somebody looks at another village now. */
    onSite: (id: string) => void;
    /** Moves the map whenever a new object arrives. */
    target: MapTarget | undefined;
}

function ZoomButtons({ onZoom }: { onZoom: (factor: number) => void }) {
    return (
        <Zoom className={pill}>
            <button
                aria-label="Vergrößern"
                onClick={() => onZoom(ZOOM_STEP)}
                type="button"
            >
                +
            </button>
            <button
                aria-label="Verkleinern"
                onClick={() => onZoom(1 / ZOOM_STEP)}
                type="button"
            >
                −
            </button>
        </Zoom>
    );
}

type Actions = ReturnType<typeof useCamera>['actions'];

const onKeys = (actions: Actions) => (event: KeyboardEvent) => {
    const moves: Partial<Record<string, () => void>> = {
        ArrowLeft: () => actions.panBy(-KEY_STEP, 0),
        ArrowRight: () => actions.panBy(KEY_STEP, 0),
        ArrowUp: () => actions.panBy(0, -KEY_STEP),
        ArrowDown: () => actions.panBy(0, KEY_STEP),
        '+': () => actions.zoomBy(ZOOM_STEP),
        '-': () => actions.zoomBy(1 / ZOOM_STEP),
    };
    const move = event.ctrlKey || event.metaKey || event.altKey ? undefined : moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    move();
};

/** Reports the village somebody looks at. Returns the nearest one if there is no scene here. */
function useNearest(middle: { east: number; north: number } | undefined, sites: Sites, onSite: (id: string) => void) {
    const site = middle && siteNear(sites, middle.east, middle.north);
    const id = site?.id;
    useEffect(() => {
        if (id !== undefined) onSite(id);
    }, [id, onSite]);
    return middle === undefined || site === undefined || isOnSite(site, middle.east, middle.north) ? undefined : site;
}

export function MapView(props: MapViewProps) {
    const { view, sites, scene, target, onSelect, onSite } = props;
    const [surface, setSurface] = useState<HTMLElement | null>(null);
    const isMap = view === 'karte';
    const options = useMemo(() => (isMap ? {} : { most: CLOSEST, start: startOn(sites) }), [isMap, sites]);
    const { camera, size, actions } = useCamera(surface, options);
    const middle = camera && size && middleOf(camera, size);
    const missing = useNearest(isMap ? undefined : middle, sites, onSite);
    const pendingClick = useRef(0);

    /** A new view stays where the last one was and does not go back to what was opened before. */
    const oldTarget = useRef(target);
    useEffect(() => {
        if (target !== undefined && target !== oldTarget.current) actions.showPoint(target.east, target.north);
    }, [actions, target]);

    const onKeyDown = onKeys(actions);

    // A single tap centres that point: the way to pan without dragging (WCAG 2.5.7).
    const onClick = (event: MouseEvent<HTMLElement>) => {
        clearTimeout(pendingClick.current);
        if (camera === undefined || size === undefined || event.detail > 1) return;
        if (event.target instanceof Element) {
            if (event.target.closest('button') !== null) return;
            const line = event.target.closest('[data-line]')?.getAttribute('data-line');
            if (line != null) {
                onSelect({ kind: 'line', id: line });
                return;
            }
            const part = event.target.closest('[data-part]')?.getAttribute('data-part');
            if (part != null) {
                onSelect({ kind: 'part', id: part });
                return;
            }
        }
        const { left, top } = event.currentTarget.getBoundingClientRect();
        const offset = { x: event.clientX - left - size.width / 2, y: event.clientY - top - size.height / 2 };
        const { west, north } = visibleBounds(camera, size);
        const spot: Position = [
            west + (event.clientX - left) / camera.scale,
            north - (event.clientY - top) / camera.scale,
        ];
        const found = isMap || scene === undefined ? undefined : selectionAt(scene, spot, 1 / camera.scale);
        pendingClick.current = window.setTimeout(() => {
            actions.panBy(offset.x, offset.y);
            if (found !== undefined) onSelect(found);
        }, DOUBLE_CLICK_MS);
    };

    return (
        <Frame>
            <Surface
                ref={setSurface}
                aria-label="Karte. Pfeiltasten verschieben, Plus und Minus zoomen. Orte, Bäche und Straßen stehen auch in der Liste."
                onClick={onClick}
                onKeyDown={onKeyDown}
                role="application"
                data-view={view}
                style={camera && { backgroundPosition: `${camera.x}px ${camera.y}px` }}
                tabIndex={0}
            >
                {camera !== undefined && size !== undefined && size.width > 0 && (
                    <MapLayers
                        {...props}
                        camera={camera}
                        size={size}
                    />
                )}
            </Surface>
            {view === 'plan' && camera !== undefined && missing === undefined && <PlanLegend scale={camera.scale} />}
            {missing !== undefined && (
                <MissingNote
                    onGo={() => actions.showPoint(...missing.centre)}
                    site={missing}
                    sites={sites}
                />
            )}
            <ZoomButtons onZoom={actions.zoomBy} />
        </Frame>
    );
}
