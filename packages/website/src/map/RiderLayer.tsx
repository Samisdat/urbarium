import { rider } from '@urbarium/tiles/embroidery';

import { toWorld } from './camera.ts';
import { Motif } from './Embroidery.tsx';
import { drawingScale } from './motifs.ts';
import { overlay } from './overlay.ts';

import type { Camera } from './camera.ts';
import type { Line } from '@urbarium/data';

const UNIT = 0.5;
const MIN_SCALE = 0.12;
/** Where on the road he rides, as a share of its points. */
const POSITION = 0.3;

/** A traveller to Cologne on every highway. Pure ornament (ADR 0008). */
export function RiderLayer({ camera, lines }: { camera: Camera; lines: readonly Line[] }) {
    if (camera.scale < MIN_SCALE) return null;
    const unit = UNIT * drawingScale(camera.scale);
    return (
        <svg
            aria-hidden="true"
            className={overlay}
        >
            {lines.flatMap(({ id, kind, points }) => {
                const point = points[Math.floor(points.length * POSITION)];
                if (kind !== 'strasse' || point === undefined) return [];
                const { x, y } = toWorld(point[0], point[1]);
                const left = x * camera.scale + camera.x;
                const top = y * camera.scale + camera.y;
                return [
                    <g
                        key={id}
                        transform={`translate(${left} ${top}) scale(${-unit} ${unit})`}
                    >
                        <Motif markup={rider} />
                    </g>,
                ];
            })}
        </svg>
    );
}
