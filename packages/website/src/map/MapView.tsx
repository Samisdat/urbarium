import { styled } from '@linaria/react';
import { useEffect, useRef, useState } from 'react';

import { FrameLayer } from './FrameLayer.tsx';
import { LineLayer } from './LineLayer.tsx';
import { PlaceLayer } from './PlaceLayer.tsx';
import { RiderLayer } from './RiderLayer.tsx';
import { TileLayer } from './TileLayer.tsx';
import { useCamera } from './useCamera.ts';

import type { Selection } from './InfoCard.tsx';
import type { Line, Place } from '@urbarium/data';
import type { KeyboardEvent, MouseEvent } from 'react';

const DOUBLE_CLICK_MS = 280;
const KEY_STEP = 90;
const ZOOM_STEP = 1.6;

const Frame = styled.div`
    position: relative;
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
`;

export interface MapTarget {
    east: number;
    north: number;
}

interface MapViewProps {
    places: readonly Place[];
    lines: readonly Line[];
    selected: Selection | undefined;
    /** The ground is estimated, so it goes when only attested things are shown. */
    showGround: boolean;
    /** Moves the map whenever a new object arrives. */
    target: MapTarget | undefined;
    onSelect: (selection: Selection) => void;
}

export function MapView({ places, lines, selected, showGround, target, onSelect }: MapViewProps) {
    const [surface, setSurface] = useState<HTMLElement | null>(null);
    const { camera, size, actions } = useCamera(surface);
    const pendingClick = useRef(0);

    useEffect(() => {
        if (target !== undefined) actions.showPoint(target.east, target.north);
    }, [actions, target]);

    const moves: Partial<Record<string, () => void>> = {
        ArrowLeft: () => actions.panBy(-KEY_STEP, 0),
        ArrowRight: () => actions.panBy(KEY_STEP, 0),
        ArrowUp: () => actions.panBy(0, -KEY_STEP),
        ArrowDown: () => actions.panBy(0, KEY_STEP),
        '+': () => actions.zoomBy(ZOOM_STEP),
        '-': () => actions.zoomBy(1 / ZOOM_STEP),
    };
    const onKeyDown = (event: KeyboardEvent) => {
        const move = event.ctrlKey || event.metaKey || event.altKey ? undefined : moves[event.key];
        if (move === undefined) return;
        event.preventDefault();
        move();
    };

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
        }
        const { left, top } = event.currentTarget.getBoundingClientRect();
        const offset = { x: event.clientX - left - size.width / 2, y: event.clientY - top - size.height / 2 };
        pendingClick.current = window.setTimeout(() => actions.panBy(offset.x, offset.y), DOUBLE_CLICK_MS);
    };

    return (
        <Frame>
            <Surface
                ref={setSurface}
                aria-label="Karte. Pfeiltasten verschieben, Plus und Minus zoomen. Orte, Bäche und Straßen stehen auch in der Liste."
                onClick={onClick}
                onKeyDown={onKeyDown}
                role="application"
                style={camera && { backgroundPosition: `${camera.x}px ${camera.y}px` }}
                tabIndex={0}
            >
                {camera !== undefined && size !== undefined && size.width > 0 && (
                    <>
                        {showGround && (
                            <TileLayer
                                camera={camera}
                                size={size}
                            />
                        )}
                        <LineLayer
                            camera={camera}
                            lines={lines}
                            selected={selected?.kind === 'line' ? selected.id : undefined}
                        />
                        <RiderLayer
                            camera={camera}
                            lines={lines}
                        />
                        <FrameLayer camera={camera} />
                        <PlaceLayer
                            camera={camera}
                            onSelect={id => onSelect({ kind: 'place', id })}
                            places={places}
                            selected={selected?.kind === 'place' ? selected.id : undefined}
                        />
                    </>
                )}
            </Surface>
            <Zoom>
                <button
                    aria-label="Vergrößern"
                    onClick={() => actions.zoomBy(ZOOM_STEP)}
                    type="button"
                >
                    +
                </button>
                <button
                    aria-label="Verkleinern"
                    onClick={() => actions.zoomBy(1 / ZOOM_STEP)}
                    type="button"
                >
                    −
                </button>
            </Zoom>
        </Frame>
    );
}
