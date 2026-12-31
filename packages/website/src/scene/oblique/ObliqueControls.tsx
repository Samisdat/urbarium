import { styled } from '@linaria/react';

import { pill } from '../../map/pill.ts';
import { TILT } from './stage.ts';

import type { Look } from './stage.ts';

const Controls = styled.div`
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;

    .wide {
        grid-column: 1 / -1;
    }

    > div {
        display: contents;
    }

    /* Zoom sits where the map has it, turning and tilting go to the other side. */
    @media (width < 800px) {
        display: contents;

        > div {
            position: absolute;
            bottom: 12px;
            display: grid;
        }

        .turn {
            left: 12px;
            grid-auto-flow: column;

            button + button {
                border-top: 0;
                border-left: 1px solid var(--yarn-gilt);
            }

            .wide {
                grid-column: auto;
                width: auto;
                padding: 0 0.75rem;
                font-size: 18px;
            }
        }

        .zoom {
            right: 12px;
        }
    }

    @media (width >= 800px) {
        button {
            min-width: 44px;
            min-height: 44px;
            padding: 0 0.6rem;
            border: 2.5px solid var(--yarn-iron-gall);
            border-radius: 6px;
            background: var(--surface-card);
            box-shadow: inset 0 0 0 2.5px var(--yarn-gilt);
            color: var(--ink-madder);
            font:
                700 18px/1 Almendra,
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

/** One step closer or further away. */
export const ZOOM = 1.4;
/** One step around, in radians. */
export const TURN = 0.2;

/** Everything a finger can do with a gesture also has a button (WCAG 2.5.7). */
export function ObliqueControls({ onChange }: { onChange: (move: (look: Look) => Partial<Look>) => void }) {
    return (
        <Controls>
            <div className={`${pill} turn`}>
                <button
                    aria-label="Nach links drehen"
                    onClick={() => onChange(({ turn }) => ({ turn: turn - TURN * 2 }))}
                    type="button"
                >
                    ↺
                </button>
                <button
                    aria-label="Nach rechts drehen"
                    onClick={() => onChange(({ turn }) => ({ turn: turn + TURN * 2 }))}
                    type="button"
                >
                    ↻
                </button>
                <button
                    className="wide"
                    onClick={() => onChange(({ tilt }) => ({ tilt: tilt > 0.4 ? TILT.top : TILT.oblique }))}
                    type="button"
                >
                    Kippen
                </button>
            </div>
            <div className={`${pill} zoom`}>
                <button
                    aria-label="Vergrößern"
                    onClick={() => onChange(({ distance }) => ({ distance: distance / ZOOM }))}
                    type="button"
                >
                    +
                </button>
                <button
                    aria-label="Verkleinern"
                    onClick={() => onChange(({ distance }) => ({ distance: distance * ZOOM }))}
                    type="button"
                >
                    −
                </button>
            </div>
        </Controls>
    );
}
