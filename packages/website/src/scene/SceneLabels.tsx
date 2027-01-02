import { styled } from '@linaria/react';

import { toWorld } from '../map/camera.ts';
import { labelsOf, namesWithRoom } from './labels.ts';

import type { Camera } from '../map/camera.ts';
import type { Scene } from '@urbarium/scene';

export const SceneLabel = styled.span`
    position: absolute;
    top: 0;
    left: 0;
    padding: 0 0.4rem;
    border-radius: 4px;
    background: var(--surface-card);
    color: var(--text-default);
    font-size: 0.95rem;
    line-height: 1.5;
    white-space: nowrap;
    pointer-events: none;

    &[data-part] {
        cursor: pointer;
        pointer-events: auto;
    }
`;

/** Names over the aerial view. The panel holds the same ones for keyboard and screen reader. */
export function SceneLabels({ camera, scene }: { camera: Camera; scene: Scene }) {
    if (camera.scale < 0.8) return null;
    const labels = labelsOf(scene).map(({ id, name, at: [east, north], reach }) => {
        const { x, y } = toWorld(east, north - reach);
        return { id, name, spot: { left: x * camera.scale + camera.x, top: y * camera.scale + camera.y } };
    });
    const hasRoom = namesWithRoom(labels, camera.scale < 1.4);
    return (
        <div aria-hidden="true">
            {labels
                .filter((_, index) => hasRoom[index])
                .map(({ id, name, spot: { left, top } }) => (
                    <SceneLabel
                        key={id}
                        data-part={id}
                        style={{ transform: `translate(${left}px, ${top}px) translateX(-50%)` }}
                    >
                        {name}
                    </SceneLabel>
                ))}
        </div>
    );
}
