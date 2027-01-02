import { styled } from '@linaria/react';
import { AERIAL_LEVELS, resolutionOf, TILE_SIZE, tileBounds, tilePath, tilesAt } from '@urbarium/grid';

import { toWorld, visibleBounds } from '../map/camera.ts';

import type { Camera, Size } from '../map/camera.ts';
import type { Sites } from './views.ts';

const Level = styled.div`
    position: absolute;
    top: 0;
    left: 0;
    transform-origin: 0 0;
    pointer-events: none;
`;

const Picture = styled.img`
    position: absolute;
    max-width: none;
`;

/** The coarsest level that is still sharp on this screen. */
function levelFor(metresPerPixel: number): number {
    let level: number = AERIAL_LEVELS.min;
    while (level < AERIAL_LEVELS.max && resolutionOf(level) > metresPerPixel * 1.2) level++;
    return level;
}

/** The coarsest pictures lie below, so there is no hole while the finer ones load. */
export function AerialLayer({ camera, size, sites }: { camera: Camera; size: Size; sites: Sites }) {
    const ratio = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
    const wanted = levelFor(1 / (camera.scale * ratio));
    const visible = visibleBounds(camera, size);
    const areas = sites.map(({ bounds }) => bounds);
    return [...new Set([AERIAL_LEVELS.min, wanted])].map(level => {
        const resolution = resolutionOf(level);
        return (
            <Level
                key={level}
                style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale * resolution})` }}
            >
                {tilesAt(level, areas, visible).map(tile => {
                    const { west, north } = tileBounds(tile);
                    const { x, y } = toWorld(west, north);
                    const path = tilePath(tile);
                    return (
                        <Picture
                            key={path}
                            alt=""
                            draggable={false}
                            height={TILE_SIZE}
                            src={`/aerial/${path}`}
                            style={{ left: x / resolution, top: y / resolution }}
                            width={TILE_SIZE}
                        />
                    );
                })}
            </Level>
        );
    });
}
