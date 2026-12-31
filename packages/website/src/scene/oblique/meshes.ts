import {
    BoxGeometry,
    BufferGeometry,
    CanvasTexture,
    ConeGeometry,
    DoubleSide,
    Float32BufferAttribute,
    Group,
    IcosahedronGeometry,
    InstancedBufferAttribute,
    InstancedMesh,
    Mesh,
    MeshLambertMaterial,
    RepeatWrapping,
    SphereGeometry,
    SRGBColorSpace,
    Vector3,
} from 'three';

import { Pen } from './pen.ts';

import type { Bag, Batch, Colour, Roofs } from './bag.ts';
import type { Height } from './pen.ts';

/** A ball with dents, one metre across like all the other shapes. */
function lumpShape(detail: number): BufferGeometry {
    const geometry = new IcosahedronGeometry(0.5, detail);
    const points = geometry.getAttribute('position');
    const point = new Vector3();
    for (let index = 0; index < points.count; index++) {
        point.fromBufferAttribute(points, index);
        const { x, y, z } = point;
        point.multiplyScalar(1 + 0.12 * Math.sin(x * 14 + 1) * Math.cos(y * 12) + 0.1 * Math.sin(z * 18));
        points.setXYZ(index, point.x, point.y, point.z);
    }
    geometry.computeVertexNormals();
    return geometry;
}

/** Stripes of straw, drawn once in the browser. */
function straw(): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const pen = canvas.getContext('2d');
    if (pen !== null) {
        pen.fillStyle = '#d8d8d8';
        pen.fillRect(0, 0, 512, 512);
        for (let index = 0; index < 5200; index++) {
            pen.fillStyle = index % 2 === 0 ? 'rgba(255,255,255,.16)' : 'rgba(40,30,20,.13)';
            const [x, y] = [(index * 197.3) % 512, ((index * 89.7) % 540) - 28];
            pen.fillRect(x, y, 2, 16 + ((index * 31) % 44));
        }
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    return texture;
}

function copies(bag: Bag, geometry: BufferGeometry, isRough: boolean): InstancedMesh {
    const count = bag.matrices.length / 16;
    const mesh = new InstancedMesh(geometry, new MeshLambertMaterial({ flatShading: isRough }), count);
    mesh.instanceMatrix.array.set(bag.matrices);
    mesh.instanceColor = new InstancedBufferAttribute(Float32Array.from(bag.colours), 3);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return mesh;
}

function roofMesh({ positions, normals, uvs, colours }: Roofs): Mesh {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
    geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
    const material = new MeshLambertMaterial({ map: straw(), vertexColors: true, side: DoubleSide });
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
}

export function meshesOf({ box, ball, lump, twig, cone, roofs }: Batch): Group {
    const group = new Group();
    group.add(
        copies(box, new BoxGeometry(1, 1, 1), false),
        copies(ball, new SphereGeometry(0.5, 12, 8), false),
        copies(lump, lumpShape(2), true),
        copies(twig, lumpShape(1), true),
        copies(cone, new ConeGeometry(0.5, 1, 9), true)
    );
    if (roofs.positions.length > 0) group.add(roofMesh(roofs));
    return group;
}

/** From the south-west corner of the scene: east, north, radius, height, kind. The aerial view wrote them down. */
export type TreeRow = readonly [number, number, number, number, number];

const STOOK = 9;
const BUSH = 4;
/** Young stems of a coppice, many from one stump. */
const SHOOTS = 5;
const CROWNS: Record<number, Colour> = {
    0: [82, 100, 46],
    1: [76, 98, 44],
    2: [110, 122, 68],
    3: [104, 118, 58],
    4: [86, 102, 48],
    5: [92, 108, 56],
};
/** Trees this close to the middle of the village get a fuller crown. */
const NEAR = 260;

/** The same trees and stooks as in the aerial view, at the same spots. */
export function plant(rows: readonly TreeRow[], batch: Batch, height: Height, corner: readonly [number, number]) {
    for (const [index, [east, north, radius, top, kind]] of rows.entries()) {
        const [x, y] = [east + corner[0], north + corner[1]];
        const pen = new Pen(batch, height, `baum-${index}`, [x, y], 0);
        if (kind === STOOK) {
            pen.cone({ u: 0, v: 0, size: [2 * radius, 2 * radius, top], colour: [206, 178, 114] });
            continue;
        }
        const colour = CROWNS[kind] ?? CROWNS[0] ?? [82, 100, 46];
        const crown = (u: number, v: number, lift: number, size: number, tall: number) =>
            pen.lump({ u, v, lift, size: [size, size, tall], colour: pen.vary(colour, 0.12), turn: pen.random() * 6 });
        if (kind === BUSH || kind === SHOOTS) {
            pen.twig({
                u: 0,
                v: 0,
                lift: top * 0.45,
                size: [2 * radius, 2 * radius, top],
                colour: pen.vary(colour, 0.12),
                turn: pen.random() * 6,
            });
            continue;
        }
        const isNear = Math.hypot(x, y) < NEAR;
        crown(0, 0, top * 0.66, 2 * radius * (isNear ? 0.86 : 1.05), top * 0.66);
        if (!isNear) continue;
        pen.box({ u: 0, v: 0, lift: -0.3, size: [radius * 0.17, radius * 0.17, top * 0.6], colour: [92, 76, 58] });
        for (let part = 0; part < 4; part++) {
            const turn = part * 1.57 + pen.random();
            const [u, v] = [radius * 0.52 * Math.cos(turn), radius * 0.52 * Math.sin(turn)];
            crown(u, v, top * pen.between(0.52, 0.74), radius * 1.05, top * 0.42);
        }
    }
}
