import { styled } from '@linaria/react';
import { useMemo } from 'react';

import { toWorld } from './camera.ts';
import { spread, visibleLabels, visibleMarkers } from './declutter.ts';
import { Motif } from './Embroidery.tsx';
import { drawingScale, motifOf, people, shieldOf } from './motifs.ts';

import type { Camera } from './camera.ts';
import type { Lord, Place, PlaceKind } from '@urbarium/data';

const RANK: Record<PlaceKind, number> = {
    stadt: 0,
    kloster: 1,
    dorf: 2,
    kirche: 3,
    burg: 4,
    oberhof: 5,
    hof: 6,
    muehle: 7,
    weiler: 8,
};
const MIN_TAP_SIZE = 44;
/** CSS pixels per drawing unit at the normal zoom. */
const UNIT = 0.62;

const MarkerButton = styled.button`
    position: absolute;
    top: 0;
    left: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--text-default);
    cursor: pointer;

    svg {
        position: absolute;
        bottom: 0;
        left: 50%;
        overflow: visible;
    }

    &[data-selected] svg {
        filter: drop-shadow(0 0 1px var(--yarn-gilt)) drop-shadow(0 0 5px var(--yarn-gilt))
            drop-shadow(0 0 5px var(--yarn-gilt));
    }
`;

const Label = styled.span`
    position: absolute;
    top: 100%;
    left: 50%;
    font:
        400 15px/24px 'Uncial Antiqua',
        Georgia,
        serif;
    letter-spacing: 0.02em;
    paint-order: stroke fill;
    white-space: nowrap;
    transform: translateX(-50%);
    -webkit-text-stroke: 5px var(--surface-map);

    &[data-large] {
        font-size: 21px;
    }

    [data-selected] > & {
        color: var(--ink-vermilion);
    }
`;

const Residents = styled.small`
    display: block;
    margin-top: -4px;
    color: var(--text-default);
    font:
        700 14px/16px Almendra,
        Georgia,
        serif;
    letter-spacing: 0;
    text-align: center;
`;

const NAME_HEIGHT = 24;
const RESIDENTS_HEIGHT = 13;
const RESIDENTS_WIDTH = 92;

const isLarge = (kind: PlaceKind) => RANK[kind] <= RANK.dorf;

interface PlaceLayerProps {
    camera: Camera;
    places: readonly Place[];
    /** Undefined while the layer is switched off. */
    lords: Record<string, Lord> | undefined;
    showResidents: boolean;
    selected: string | undefined;
    onSelect: (id: string) => void;
}

/**
 * The markers are for pointers only. Keyboard and screen reader use the list, which has
 * the same places and more detail (ADR 0013).
 */
export function PlaceLayer({ camera, places, lords, showResidents, selected, onSelect }: PlaceLayerProps) {
    const drawn = useMemo(() => places.map(place => ({ place, motif: motifOf(place) })), [places]);
    const unit = UNIT * drawingScale(camera.scale);
    const shieldScale = Math.max(0.55, 0.85 * drawingScale(camera.scale));

    const all = drawn.map(({ place, motif }) => {
        const { x, y } = toWorld(place.east, place.north);
        return {
            id: place.id,
            place,
            motif,
            rank: place.id === selected ? -1 : RANK[place.kind],
            labelWidth: Math.max(
                place.name.length * (isLarge(place.kind) ? 13 : 9.5),
                showResidents ? RESIDENTS_WIDTH : 0
            ),
            labelHeight: NAME_HEIGHT + (showResidents ? RESIDENTS_HEIGHT : 0),
            width: Math.max(MIN_TAP_SIZE, motif.width * unit),
            height: Math.max(MIN_TAP_SIZE, motif.height * unit),
            x: x * camera.scale + camera.x,
            y: y * camera.scale + camera.y,
        };
    });
    const apart = spread(all);
    const visible = visibleMarkers(apart);
    const markers = apart.filter(({ id }) => visible.has(id)).sort((a, b) => a.y - b.y);
    const labelled = visibleLabels(markers);

    return (
        <div aria-hidden="true">
            {markers.map(({ id, place, motif, x, y, width, height }) => (
                <MarkerButton
                    key={id}
                    data-selected={id === selected || undefined}
                    onClick={() => onSelect(id)}
                    style={{ width, height, transform: `translate(${x - width / 2}px, ${y - height}px)` }}
                    tabIndex={-1}
                    type="button"
                >
                    <svg
                        height="1"
                        width="1"
                    >
                        <g transform={`translate(0 1) scale(${unit})`}>
                            <Motif markup={motif.markup} />
                        </g>
                        {lords !== undefined && (
                            <g
                                transform={`translate(${motif.shield[0] * unit} ${motif.shield[1] * unit}) scale(${shieldScale})`}
                            >
                                <Motif markup={shieldOf(place, lords)} />
                            </g>
                        )}
                    </svg>
                    {labelled.has(id) && (
                        <Label data-large={isLarge(place.kind) || undefined}>
                            {place.name}
                            {showResidents && place.residents !== undefined && (
                                <Residents>{people(place.residents)}</Residents>
                            )}
                        </Label>
                    )}
                </MarkerButton>
            ))}
        </div>
    );
}
