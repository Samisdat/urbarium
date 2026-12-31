import { styled } from '@linaria/react';
import { useEffect, useMemo, useRef } from 'react';

import { labelsOf } from '../labels.ts';
import { SceneLabel } from '../SceneLabels.tsx';
import { ObliqueControls, TURN, ZOOM } from './ObliqueControls.tsx';
import { useStage } from './useStage.ts';

import type { MapTarget } from '../../map/MapView.tsx';
import type { Look } from './stage.ts';
import type { Scene } from '@urbarium/scene';
import type { KeyboardEvent } from 'react';

const Canvas = styled.canvas`
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
    touch-action: none;

    &:focus-visible {
        outline: 4px solid var(--ink-lapis);
        outline-offset: -4px;
    }
`;

const Message = styled.output`
    position: absolute;
    inset: 0;
    display: grid;
    margin: 0;
    padding: 1rem;
    background: var(--surface-map);
    text-align: center;
    place-items: center;
    pointer-events: none;
`;

/** Moves with the view: the arrow up always goes away from the viewer. */
function moved(look: Look, right: number, ahead: number): Partial<Look> {
    const [cos, sin] = [Math.cos(look.turn), Math.sin(look.turn)];
    const step = look.distance * 0.12;
    return { x: look.x + (right * cos - ahead * sin) * step, y: look.y + (right * sin + ahead * cos) * step };
}

const KEYS: Partial<Record<string, (look: Look) => Partial<Look>>> = {
    ArrowLeft: look => moved(look, -1, 0),
    ArrowRight: look => moved(look, 1, 0),
    ArrowUp: look => moved(look, 0, 1),
    ArrowDown: look => moved(look, 0, -1),
    '+': look => ({ distance: look.distance / ZOOM }),
    '-': look => ({ distance: look.distance * ZOOM }),
};
const SHIFTED: typeof KEYS = {
    ArrowLeft: look => ({ turn: look.turn - TURN }),
    ArrowRight: look => ({ turn: look.turn + TURN }),
    ArrowUp: look => ({ tilt: look.tilt - TURN }),
    ArrowDown: look => ({ tilt: look.tilt + TURN }),
};

/** The village from above and from the side. You move it like the map (ADR 0006). */
export function ObliqueView({ scene, target }: { scene: Scene; target: MapTarget | undefined }) {
    const labels = useMemo(() => labelsOf(scene), [scene]);
    const { canvas, names, stage, state } = useStage(scene, labels);

    const oldTarget = useRef(target);
    useEffect(() => {
        if (target === undefined || target === oldTarget.current) return;
        stage.current?.lookAt({ x: target.east - scene.centre[0], y: target.north - scene.centre[1], distance: 160 });
    }, [scene, stage, target]);

    const change = (move: (look: Look) => Partial<Look>) => {
        const open = stage.current;
        if (open !== null) open.lookAt(move(open.look()));
    };
    const onKeyDown = (event: KeyboardEvent) => {
        const move =
            event.ctrlKey || event.metaKey || event.altKey ? undefined : (event.shiftKey ? SHIFTED : KEYS)[event.key];
        if (move === undefined) return;
        event.preventDefault();
        change(move);
    };

    return (
        <>
            <Canvas
                ref={canvas}
                aria-label="Schrägsicht. Pfeiltasten verschieben, mit Umschalttaste drehen und kippen, Plus und Minus zoomen. Alle Orte stehen auch in der Liste."
                onKeyDown={onKeyDown}
                role="application"
                tabIndex={0}
            />
            <div
                ref={names}
                aria-hidden="true"
            >
                {labels.map(({ id, name }) => (
                    <SceneLabel
                        key={id}
                        hidden
                    >
                        {name}
                    </SceneLabel>
                ))}
            </div>
            {state !== 'ready' && (
                <Message>
                    {state === 'loading'
                        ? 'Die Schrägsicht wird geladen.'
                        : 'Die Schrägsicht lässt sich hier nicht anzeigen. Der Browser braucht dafür WebGL.'}
                </Message>
            )}
            <ObliqueControls onChange={change} />
        </>
    );
}
