import { css } from '@linaria/core';
import { memo } from 'react';

import { toWorld } from './camera.ts';
import { smoothPath } from './path.ts';

import type { Camera } from './camera.ts';
import type { Line } from '@urbarium/data';

const layer = css`
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;

    path {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        vector-effect: non-scaling-stroke;
    }
`;

/** Yarns from bottom to top. Dots stand for "vermutet", an outline for "erschlossen", solid work for "belegt" (ADR 0008). */
function yarnsFor({ kind, level }: Line) {
    const [dark, light] =
        kind === 'bach' ? ['var(--yarn-woad)', 'var(--yarn-lapis)'] : ['var(--ink-ochre)', 'var(--yarn-gilt)'];
    const halo = { stroke: 'var(--surface-map)', width: 11, dash: 'none' };
    if (level === 'vermutet') {
        return [halo, { stroke: dark, width: 6.5, dash: '0.1 10' }, { stroke: light, width: 3.5, dash: '0.1 10' }];
    }
    if (level === 'erschlossen') {
        return [
            halo,
            { stroke: dark, width: 7, dash: '11 2.5' },
            { stroke: 'var(--surface-card)', width: 3.2, dash: 'none' },
        ];
    }
    return [halo, { stroke: dark, width: 7, dash: 'none' }, { stroke: light, width: 4.5, dash: '9 3' }];
}

const LinePaths = memo(function LinePaths({ line }: { line: Line }) {
    const path = smoothPath(line.points.map(([east, north]) => toWorld(east, north)));
    return yarnsFor(line).map(({ stroke, width, dash }) => (
        <path
            key={`${stroke}${width}`}
            d={path}
            stroke={stroke}
            strokeDasharray={dash}
            strokeWidth={width}
        />
    ));
});

export function LineLayer({ camera, lines }: { camera: Camera; lines: readonly Line[] }) {
    return (
        <svg
            aria-hidden="true"
            className={layer}
        >
            <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
                {lines.map(line => (
                    <LinePaths
                        key={line.id}
                        line={line}
                    />
                ))}
            </g>
        </svg>
    );
}
