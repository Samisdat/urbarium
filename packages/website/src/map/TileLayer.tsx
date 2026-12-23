import { styled } from '@linaria/react';
import { COVERAGE, levelFor, resolutionOf, TILE_SIZE, tileBounds, tilePath, tilesIn } from '@urbarium/grid';
import { memo, useCallback, useState } from 'react';

import { intersect, toWorld, visibleBounds } from './camera.ts';

import type { Camera, Size } from './camera.ts';
import type { TileId } from '@urbarium/grid';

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

interface TileLayerProps {
    camera: Camera;
    size: Size;
}

export function TileLayer({ camera, size }: TileLayerProps) {
    const [settled, setSettled] = useState<ReadonlySet<string>>(new Set());
    const onSettled = useCallback((path: string) => setSettled(paths => new Set(paths).add(path)), []);

    const area = intersect(visibleBounds(camera, size), COVERAGE);
    const wanted = levelFor(1 / (camera.scale * PIXEL_RATIO));
    const [shown, setShown] = useState(wanted);
    const tilesOf = (level: number): TileId[] => (area === undefined ? [] : tilesIn(area, level));

    // The old level stays until the new one is complete, so zooming never shows holes.
    const ready = tilesOf(wanted).every(tile => settled.has(tilePath(tile)));
    if (ready && shown !== wanted) setShown(wanted);

    return [...new Set([shown, wanted])].map(level => {
        const resolution = resolutionOf(level);
        return (
            <Level
                key={level}
                style={{
                    transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale * resolution})`,
                    visibility: level === shown ? 'visible' : 'hidden',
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
