import type { Look } from './stage.ts';
import type { Position, Scene } from '@urbarium/scene';

/** Metres that one unit of distance shows from edge to edge, at 35 degrees. */
const SPAN = 2 * Math.tan((35 * Math.PI) / 360);
const START = { x: -10, y: -25, distance: 430, tilt: 0.9, turn: 0.45 } as const;

/** The same address as the map: the middle in UTM 32 and metres per pixel, so all views share a link (ADR 0006). */
export function hashOf(
    { x, y, distance }: Pick<Look, 'x' | 'y' | 'distance'>,
    [east, north]: Position,
    height: number
): string {
    return `#${Math.round(x + east)},${Math.round(y + north)},${((distance * SPAN) / height).toFixed(2)}`;
}

/** Begins where the map was, if that lies in the village and is close enough to see something. */
export function lookFrom(hash: string, { bounds, centre }: Pick<Scene, 'bounds' | 'centre'>, height: number): Look {
    const [east = NaN, north = NaN, metres = NaN] = hash.replace('#', '').split(',').map(Number);
    const isHere = east > bounds.west && east < bounds.east && north > bounds.south && north < bounds.north;
    const distance = (metres * height) / SPAN;
    if (!isHere || !(distance > 0) || distance > 900) return START;
    return { ...START, x: east - centre[0], y: north - centre[1], distance };
}
