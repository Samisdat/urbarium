import { COVERAGE } from '@urbarium/grid';

import type { Bounds } from '@urbarium/grid';

/** Screen position = scale * world position + offset. World is metres from the north-west corner of COVERAGE. */
export interface Camera {
    x: number;
    y: number;
    scale: number;
}

export interface Size {
    width: number;
    height: number;
}

/** Pixels per metre. */
export const SCALE = { min: 0.04, max: 1, place: 0.5 } as const;

export const WORLD = { width: COVERAGE.east - COVERAGE.west, height: COVERAGE.north - COVERAGE.south } as const;

export const toWorld = (east: number, north: number) => ({ x: east - COVERAGE.west, y: COVERAGE.north - north });

export const isCovered = (east: number, north: number) =>
    east >= COVERAGE.west && east <= COVERAGE.east && north >= COVERAGE.south && north <= COVERAGE.north;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function cameraAt(east: number, north: number, scale: number, size: Size): Camera {
    const world = toWorld(east, north);
    return { x: size.width / 2 - world.x * scale, y: size.height / 2 - world.y * scale, scale };
}

export function visibleBounds({ x, y, scale }: Camera, { width, height }: Size): Bounds {
    return {
        west: COVERAGE.west - x / scale,
        east: COVERAGE.west + (width - x) / scale,
        north: COVERAGE.north + y / scale,
        south: COVERAGE.north - (height - y) / scale,
    };
}

/** The shared part of two areas, or undefined when they do not touch. */
export function intersect(a: Bounds, b: Bounds): Bounds | undefined {
    const bounds = {
        west: Math.max(a.west, b.west),
        east: Math.min(a.east, b.east),
        south: Math.max(a.south, b.south),
        north: Math.min(a.north, b.north),
    };
    return bounds.west < bounds.east && bounds.south < bounds.north ? bounds : undefined;
}

/** "#364429,5680777,2.50": centre in UTM 32 and metres per pixel, so 2D and 3D can share a link (ADR 0006). */
export function toHash(camera: Camera, size: Size): string {
    const { west, east, south, north } = visibleBounds(camera, size);
    return `#${Math.round((west + east) / 2)},${Math.round((south + north) / 2)},${(1 / camera.scale).toFixed(2)}`;
}

export function fromHash(hash: string, size: Size): Camera | undefined {
    const [east, north, metresPerPixel, ...rest] = hash.replace('#', '').split(',').map(Number);
    if (east === undefined || north === undefined || metresPerPixel === undefined || rest.length > 0) return undefined;
    if (![east, north, metresPerPixel].every(Number.isFinite) || metresPerPixel <= 0) return undefined;
    return cameraAt(
        clamp(east, COVERAGE.west, COVERAGE.east),
        clamp(north, COVERAGE.south, COVERAGE.north),
        clamp(1 / metresPerPixel, SCALE.min, SCALE.max),
        size
    );
}
