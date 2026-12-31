import { styled } from '@linaria/react';
import {
    disjoint,
    FINISHED,
    intersect,
    levelFor,
    OVERVIEW_LEVEL,
    resolutionOf,
    SHOWN,
    surfaceOf,
    TILE_SIZE,
    tileBounds,
    tilePath,
    tilesAt,
} from '@urbarium/grid';
import { memo, useCallback, useState } from 'react';

import { toWorld, visibleBounds } from './camera.ts';

import type { Camera, Size } from './camera.ts';
import type { Bounds, TileId } from '@urbarium/grid';

/** Tiles may move to another host later (ADR 0012). */
const TILE_BASE = process.env.NEXT_PUBLIC_TILE_BASE ?? 'tiles';
/** The motifs in the tiles are drawn for two pixels per CSS pixel, so they have the same size on every screen. */
const PIXEL_RATIO = 2;
/** Hides the hairline that browsers leave between scaled images. */
const OVERLAP = 1;

const Level = styled.div`
    position: absolute;
    top: 0;
    left: 0;
    transform-origin: 0 0;
    pointer-events: none;
`;

const TileImage = styled.img`
    position: absolute;
    max-width: none;
    user-select: none;
`;

interface TileProps {
    path: string;
    left: number;
    top: number;
    onSettled: (path: string) => void;
}

const Tile = memo(function Tile({ path, left, top, onSettled }: TileProps) {
    const settle = () => onSettled(path);
    return (
        <TileImage
            alt=""
            draggable={false}
            height={TILE_SIZE + OVERLAP}
            onError={settle}
            onLoad={settle}
            src={`${TILE_BASE}/${path}`}
            style={{ left, top }}
            width={TILE_SIZE + OVERLAP}
        />
    );
});

const DETAIL = disjoint(FINISHED);

/** Whether the finished areas fill the screen, also when it takes several of them. */
function isDetailed(visible: Bounds): boolean {
    const parts = DETAIL.flatMap(area => intersect(area, visible) ?? []);
    return surfaceOf(parts) >= surfaceOf([visible]);
}

/** Everything but the finished areas, in pixels of a level. Finer tiles are transparent, so the overview must not show through. */
function aroundDetail(resolution: number): string {
    const corner = (east: number, north: number) => {
        const { x, y } = toWorld(east, north);
        return `${x / resolution} ${y / resolution}`;
    };
    const ring = ({ west, east, south, north }: Bounds) =>
        `M${corner(west, north)}L${corner(east, north)}L${corner(east, south)}L${corner(west, south)}Z`;
    return `path(evenodd, "${ring(SHOWN)}${DETAIL.map(ring).join('')}")`;
}

interface TileLayerProps {
    camera: Camera;
    size: Size;
}

export function TileLayer({ camera, size }: TileLayerProps) {
    const [settled, setSettled] = useState<ReadonlySet<string>>(new Set());
    const onSettled = useCallback((path: string) => setSettled(paths => new Set(paths).add(path)), []);

    const visible = visibleBounds(camera, size);
    const wanted = levelFor(1 / (camera.scale * PIXEL_RATIO));
    const [shown, setShown] = useState(wanted);
    const tilesOf = (level: number): TileId[] => tilesAt(level, undefined, visible);

    // The old level stays until the new one is complete, so zooming never shows holes.
    const ready = tilesOf(wanted).every(tile => settled.has(tilePath(tile)));
    if (ready && shown !== wanted) setShown(wanted);

    // Finer tiles exist only in finished areas. Elsewhere the overview stays below them.
    const needsOverview = wanted > OVERVIEW_LEVEL && !isDetailed(visible);
    const levels = new Set([...(needsOverview ? [OVERVIEW_LEVEL] : []), shown, wanted]);

    return [...levels].map(level => {
        const resolution = resolutionOf(level);
        return (
            <Level
                key={level}
                style={{
                    clipPath: level < shown && level === OVERVIEW_LEVEL ? aroundDetail(resolution) : undefined,
                    transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale * resolution})`,
                    visibility: level === shown || (needsOverview && level === OVERVIEW_LEVEL) ? 'visible' : 'hidden',
                }}
            >
                {tilesOf(level).map(tile => {
                    const { west, north } = tileBounds(tile);
                    const { x, y } = toWorld(west, north);
                    const path = tilePath(tile);
                    return (
                        <Tile
                            key={path}
                            left={x / resolution}
                            onSettled={onSettled}
                            path={path}
                            top={y / resolution}
                        />
                    );
                })}
            </Level>
        );
    });
}
