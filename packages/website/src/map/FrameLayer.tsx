import { WORLD } from './camera.ts';
import { overlay } from './overlay.ts';

import type { Camera } from './camera.ts';

const DIAMOND = 'M0 -13L13 0L0 13L-13 0Z';

/** The golden frame around everything that is embroidered so far. */
export function FrameLayer({ camera }: { camera: Camera }) {
    const width = WORLD.width * camera.scale;
    const height = WORLD.height * camera.scale;
    const corners = [0, width].flatMap(x => [0, height].map(y => ({ x, y })));
    const border = { x: -5, y: -5, width: width + 10, height: height + 10, fill: 'none' };
    return (
        <svg
            aria-hidden="true"
            className={overlay}
        >
            <g transform={`translate(${camera.x} ${camera.y})`}>
                <rect
                    {...border}
                    stroke="var(--yarn-iron-gall)"
                    strokeWidth="14"
                />
                <rect
                    {...border}
                    stroke="var(--yarn-gilt)"
                    strokeWidth="10"
                />
                {corners.map(({ x, y }) => (
                    <g
                        key={`${x} ${y}`}
                        transform={`translate(${x === 0 ? -5 : x + 5} ${y === 0 ? -5 : y + 5})`}
                    >
                        <path
                            d={DIAMOND}
                            fill="var(--yarn-vermilion)"
                            stroke="var(--yarn-iron-gall)"
                            strokeWidth="2"
                        />
                        <circle
                            fill="var(--surface-card)"
                            r="4"
                        />
                    </g>
                ))}
            </g>
        </svg>
    );
}
