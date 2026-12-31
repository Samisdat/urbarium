import { styled } from '@linaria/react';

import { toWorld } from '../map/camera.ts';
import { overlay } from '../map/overlay.ts';
import { cornersOfStrip, idOf, siblingsOf, stripOf } from './field.ts';

import type { Camera } from '../map/camera.ts';
import type { Scene, Strip } from '@urbarium/scene';

const Drawing = styled.svg`
    .edge {
        fill: none;
        stroke: var(--surface-card);
        stroke-width: 7;
        stroke-linejoin: round;
    }

    .chosen {
        fill: color-mix(in oklab, var(--ink-vermilion) 22%, transparent);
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

/** Shows the chosen strip, and paler the others of the same farm. */
export function FieldMark({ camera, scene, id }: { camera: Camera; scene: Scene; id: string }) {
    const strip = stripOf(scene, id);
    if (strip === undefined) return null;
    const pathOf = (shown: Strip) =>
        `M${cornersOfStrip(shown)
            .map(([east, north]) => {
                const { x, y } = toWorld(east, north);
                return `${(x * camera.scale + camera.x).toFixed(1)} ${(y * camera.scale + camera.y).toFixed(1)}`;
            })
            .join('L')}Z`;
    return (
        <Drawing
            aria-hidden="true"
            className={overlay}
        >
            {siblingsOf(scene, strip).map(other => (
                <path
                    key={idOf(other)}
                    className="same"
                    d={pathOf(other)}
                />
            ))}
            {['edge', 'chosen'].map(kind => (
                <path
                    key={kind}
                    className={kind}
                    d={pathOf(strip)}
                />
            ))}
        </Drawing>
    );
}
