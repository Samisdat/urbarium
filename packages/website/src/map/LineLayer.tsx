import { css } from '@linaria/core';
import { smoothPath } from '@urbarium/grid';
import { memo } from 'react';

import { toWorld } from './camera.ts';
import { drawingScale } from './motifs.ts';
import { overlay } from './overlay.ts';

import type { Camera } from './camera.ts';
import type { Level, Line } from '@urbarium/data';
import type { CSSProperties } from 'react';

/**
 * --k is the drawing scale, --m the length of one drawing unit in metres and --s the number of pixels per metre.
 * A river is as wide as it was, but never thinner than its thread. --spread moves its shine apart in the same way.
 */
const yarn = css`
    fill: none;
    stroke: var(--stroke);
    stroke-width: calc(max(var(--thread) * var(--k), var(--metres) * var(--s)) * 1px + var(--rim) * var(--k) * 1px);
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
    transform: translate(calc(var(--shift) * 0.6px * var(--spread)), calc(var(--shift) * 1px * var(--spread)));
`;

interface Yarn {
    stroke: string;
    /** Width of the thread. */
    width: number;
    /** Added on top, for the ink and the glow around the thread. */
    rim?: number | undefined;
    /** Real width in metres, when the thread stands for a wide river. */
    metres?: number | undefined;
    /** One unit of shift in metres on a wide river. */
    spread?: number;
    dash?: string;
    shift?: number;
}

const lighter = (token: string, share: number) => `color-mix(in oklab, var(${token}), white ${share}%)`;

interface Style {
    /** Width of the coloured part. */
    core: Yarn;
    /** Ink on each side. */
    edge: number;
    shine: readonly Yarn[];
}

const STYLES: Record<Line['kind'], Style> = {
    bach: {
        core: { stroke: 'var(--yarn-woad)', width: 6 },
        edge: 2,
        shine: [
            { stroke: lighter('--yarn-woad', 45), width: 1.4, dash: '9 3', shift: -1 },
            { stroke: lighter('--yarn-weld', 25), width: 1.2, dash: '9 4', shift: 1.2 },
        ],
    },
    fluss: {
        core: { stroke: 'var(--yarn-woad)', width: 14 },
        edge: 2.2,
        shine: [
            { stroke: lighter('--yarn-woad', 45), width: 1.7, dash: '10 3', shift: -3.6 },
            { stroke: lighter('--yarn-weld', 25), width: 1.7, dash: '10 3' },
            { stroke: lighter('--yarn-woad', 28), width: 1.7, dash: '10 3', shift: 3.6 },
        ],
    },
    weg: {
        core: { stroke: 'color-mix(in oklab, var(--yarn-ochre), var(--surface-card) 55%)', width: 2.6 },
        edge: 1.5,
        shine: [],
    },
    strasse: {
        core: { stroke: 'var(--yarn-madder)', width: 8 },
        edge: 2.2,
        shine: [{ stroke: 'var(--yarn-gilt)', width: 1.8, dash: '6 5' }],
    },
};

/** Dots stand for "vermutet", dashes for "erschlossen", a closed line for "belegt" (ADR 0008). */
const EDGE_DASH: Record<Level, string> = { belegt: 'none', erschlossen: '13 5', vermutet: '0.1 6.5' };

/** Waters first, then paths, then highways. Edges come before all cores of a group, so junctions stay open. */
const GROUPS: readonly Line['kind'][][] = [['bach', 'fluss'], ['weg'], ['strasse']];

function Stitches({ d, thread }: { d: string; thread: Yarn }) {
    const { stroke, width, rim = 0, metres = 0, spread = 0, dash = 'none', shift = 0 } = thread;
    return (
        <path
            className={yarn}
            d={d}
            strokeDasharray={dash}
            style={
                {
                    '--stroke': stroke,
                    '--thread': width,
                    '--rim': rim,
                    '--metres': metres,
                    '--shift': shift,
                    '--spread': `max(var(--m), ${spread})`,
                } as CSSProperties
            }
        />
    );
}

/** Wide enough for a finger, although the thread is thin. */
const target = css`
    fill: none;
    stroke: transparent;
    stroke-width: max(26px, calc(var(--metres) * var(--s) * 1px));
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
    pointer-events: stroke;
    cursor: pointer;
`;

const GLOW = 9;

interface LinesProps {
    lines: readonly Line[];
    selected: string | undefined;
}

const Lines = memo(function Lines({ lines, selected }: LinesProps) {
    return GROUPS.map(kinds => {
        const group = lines
            .filter(({ kind }) => kinds.includes(kind))
            .map(line => ({
                ...line,
                d: smoothPath(line.points.map(([east, north]) => toWorld(east, north))),
                style: STYLES[line.kind],
            }));
        return (
            <g key={kinds.join()}>
                {group
                    .filter(({ id }) => id === selected)
                    .map(({ id, d, width, style }) => (
                        <Stitches
                            key={id}
                            d={d}
                            thread={{
                                stroke: 'var(--yarn-gilt)',
                                width: style.core.width,
                                rim: 2 * GLOW,
                                metres: width,
                            }}
                        />
                    ))}
                {group.map(({ id, d, level, width, style: { core, edge } }) => (
                    <Stitches
                        key={id}
                        d={d}
                        thread={{
                            stroke: 'var(--yarn-iron-gall)',
                            width: core.width,
                            rim: 2 * edge,
                            metres: width,
                            dash: EDGE_DASH[level],
                        }}
                    />
                ))}
                {group.map(({ id, d, width, style }) => (
                    <Stitches
                        key={id}
                        d={d}
                        thread={{ ...style.core, metres: width }}
                    />
                ))}
                {group.flatMap(({ id, d, width, style }) =>
                    style.shine.map(thread => (
                        <Stitches
                            key={`${id} ${thread.shift ?? 0}`}
                            d={d}
                            thread={{ ...thread, spread: (width ?? 0) / style.core.width }}
                        />
                    ))
                )}
                {group.map(({ id, d, width }) => (
                    <path
                        key={id}
                        className={target}
                        d={d}
                        data-line={id}
                        style={{ '--metres': width ?? 0 } as CSSProperties}
                    />
                ))}
            </g>
        );
    });
});

interface LineLayerProps extends LinesProps {
    camera: Camera;
}

/** A tap on a line is handled by the map, which reads data-line. The list offers the same lines to the keyboard. */
export function LineLayer({ camera, lines, selected }: LineLayerProps) {
    const k = drawingScale(camera.scale);
    return (
        <svg
            aria-hidden="true"
            className={overlay}
        >
            <g
                style={{ '--k': k, '--m': k / camera.scale, '--s': camera.scale } as CSSProperties}
                transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}
            >
                <Lines
                    lines={lines}
                    selected={selected}
                />
            </g>
        </svg>
    );
}
