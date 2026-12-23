import { styled } from '@linaria/react';

import { toWorld } from './camera.ts';
import { visibleLabels, visibleMarkers } from './declutter.ts';
import { PlaceIcon } from './PlaceIcon.tsx';

import type { Camera } from './camera.ts';
import type { Place, PlaceKind } from '@urbarium/data';

const RANK: Record<PlaceKind, number> = {
    stadt: 0,
    kloster: 1,
    dorf: 2,
    kirche: 3,
    burg: 4,
    oberhof: 5,
    hof: 6,
    muehle: 7,
};
const TAP_SIZE = 44;
const LETTER_WIDTH = 8;

const MarkerButton = styled.button`
    position: absolute;
    top: 0;
    left: 0;
    display: grid;
    place-items: center;
    width: ${TAP_SIZE}px;
    height: ${TAP_SIZE}px;
    margin: -22px 0 0 -22px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--text-default);
    cursor: pointer;

    &[data-selected] {
        background: var(--surface-card);
        box-shadow: 0 0 0 3px var(--yarn-madder);
    }
`;

const Label = styled.span`
    position: absolute;
    top: 100%;
    left: 50%;
    font:
        600 15px/1.2 Georgia,
        serif;
    paint-order: stroke fill;
    white-space: nowrap;
    transform: translateX(-50%);
    -webkit-text-stroke: 4px var(--surface-map);
`;

interface PlaceLayerProps {
    camera: Camera;
    places: readonly Place[];
    selected: string | undefined;
    onSelect: (id: string) => void;
}

/**
 * The markers are for pointers only. Keyboard and screen reader use the list, which has
 * the same places and more detail (ADR 0013).
 */
export function PlaceLayer({ camera, places, selected, onSelect }: PlaceLayerProps) {
    const all = places.map(place => {
        const { x, y } = toWorld(place.east, place.north);
        return {
            id: place.id,
            place,
            rank: place.id === selected ? -1 : RANK[place.kind],
            labelWidth: place.name.length * LETTER_WIDTH,
            x: x * camera.scale + camera.x,
            y: y * camera.scale + camera.y,
        };
    });
    const visible = visibleMarkers(all, TAP_SIZE);
    const markers = all.filter(({ id }) => visible.has(id));
    const labelled = visibleLabels(markers, TAP_SIZE);

    return (
        <div aria-hidden="true">
            {markers.map(({ id, place, x, y }) => (
                <MarkerButton
                    key={id}
                    data-selected={id === selected || undefined}
                    onClick={() => onSelect(id)}
                    style={{ transform: `translate(${x}px, ${y}px)` }}
                    tabIndex={-1}
                    type="button"
                >
                    <PlaceIcon
                        kind={place.kind}
                        level={place.level}
                    />
                    {labelled.has(id) && <Label>{place.name}</Label>}
                </MarkerButton>
            ))}
        </div>
    );
}
