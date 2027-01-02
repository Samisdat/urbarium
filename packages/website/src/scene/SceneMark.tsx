import { styled } from '@linaria/react';

import { toWorld } from '../map/camera.ts';
import { overlay } from '../map/overlay.ts';

import type { Camera } from '../map/camera.ts';
import type { Position } from '@urbarium/scene';

const Drawing = styled.svg`
    .edge {
        fill: none;
        stroke: var(--surface-card);
        stroke-width: 7;
        stroke-linejoin: round;
    }

    .chosen {
        fill: color-mix(in oklab, var(--ink-vermilion) 10%, transparent);
        stroke: var(--ink-vermilion);
        stroke-width: 3.5;
        stroke-linejoin: round;
    }

    .same {
        fill: color-mix(in oklab, var(--ink-vermilion) 16%, transparent);
        stroke: var(--ink-vermilion);
        stroke-width: 1.2;
    }
`;

/** Draws an edge around the chosen thing, and paler ones around what belongs to it. */
export function SceneMark({ camera, rings }: { camera: Camera; rings: readonly Position[][] }) {
    const [chosen, ...others] = rings.map(
        ring =>
            `M${ring
                .map(([east, north]) => {
                    const { x, y } = toWorld(east, north);
                    return `${(x * camera.scale + camera.x).toFixed(1)} ${(y * camera.scale + camera.y).toFixed(1)}`;
                })
                .join('L')}Z`
    );
    if (chosen === undefined) return null;
    return (
        <Drawing
            aria-hidden="true"
            className={overlay}
        >
            {others.length > 0 && (
                <path
                    className="same"
                    d={others.join('')}
                />
            )}
            {['edge', 'chosen'].map(kind => (
                <path
                    key={kind}
                    className={kind}
                    d={chosen}
                />
            ))}
        </Drawing>
    );
}
