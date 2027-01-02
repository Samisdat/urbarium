import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, Vector3 } from 'three';

import type { Height } from './pen.ts';
import type { Position } from '@urbarium/scene';
import type { PerspectiveCamera, Scene as World } from 'three';

/** Metres between two points of the line, so it follows the ground, and how far above the ground it lies. */
const STEP = 5;
const LIFT = 0.7;
const RED = 0xa82a1c;
/** Metres after which the haze hides everything. */
const SIGHT = 1500;

const RED_BAND = new MeshBasicMaterial({ color: RED, side: DoubleSide });

/** Metres: a field needs a broad edge to be seen, around a hen it would hide the hen. */
function bandOf(ring: readonly Position[]): number {
    const around = ring.reduce((sum, [x, y], index) => {
        const [ax, ay] = ring.at(index - 1) ?? [x, y];
        return sum + Math.hypot(x - ax, y - ay);
    }, 0);
    return Math.min(2.4, Math.max(0.45, around / 90));
}

/** A band along the edge of a piece of ground. Lines in WebGL are only a pixel wide. */
function makeMark(ring: readonly Position[], width: number, height: Height, lift: number): Mesh {
    const positions: number[] = [];
    for (const [index, [bx, by]] of ring.entries()) {
        const [ax, ay] = ring.at(index - 1) ?? [bx, by];
        const length = Math.hypot(bx - ax, by - ay);
        if (length < 0.1) continue;
        const [nx, ny] = [((by - ay) / length) * (width / 2), ((ax - bx) / length) * (width / 2)];
        const count = Math.ceil(length / STEP);
        const point = (share: number, side: number) => {
            const x = ax + (bx - ax) * share + nx * side;
            const y = ay + (by - ay) * share + ny * side;
            return [x, height(x, y) + lift, -y];
        };
        for (let step = 0; step < count; step++) {
            const [from, to] = [step / count, (step + 1) / count];
            positions.push(...point(from, -1), ...point(to, -1), ...point(to, 1));
            positions.push(...point(from, -1), ...point(to, 1), ...point(from, 1));
        }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    return new Mesh(geometry, RED_BAND);
}

/** Draws an edge around things and pieces of ground instead of the ones before. The first one is the chosen one. */
export function marker(world: World, height: Height) {
    let marks: Mesh[] = [];
    return (rings: readonly Position[][], lift = LIFT) => {
        for (const old of marks) {
            world.remove(old);
            old.geometry.dispose();
        }
        marks = rings.map((ring, index) => makeMark(ring, bandOf(ring) / (index === 0 ? 1 : 3), height, lift));
        if (marks.length > 0) world.add(...marks);
    };
}

/**
 * The spot on the ground behind a pixel, counted from the middle of the screen from -1 to 1. It walks along the view until
 * that is below the ground. The land has no overhangs, so this finds the first hit.
 */
export function groundAt(camera: PerspectiveCamera, x: number, y: number, height: Height): Position | undefined {
    const eye = camera.position;
    const ahead = new Vector3(x, y, 0.5).unproject(camera).sub(eye).normalize();
    for (let metres = 0; metres < SIGHT; metres++) {
        const spot = ahead.clone().multiplyScalar(metres).add(eye);
        if (spot.y < height(spot.x, -spot.z)) return [spot.x, -spot.z];
    }
    return undefined;
}
