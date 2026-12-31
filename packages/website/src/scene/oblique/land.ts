import {
    BufferGeometry,
    Float32BufferAttribute,
    Mesh,
    MeshLambertMaterial,
    SRGBColorSpace,
    TextureLoader,
} from 'three';

import type { Height } from './pen.ts';
import type { Bounds } from '@urbarium/grid';
import type { Texture } from 'three';

/** Heights around a scene in decimetres, from the south-west corner row by row to the north. */
export interface Heights extends Bounds {
    metres: number;
    count: number;
    heights: number[];
}

/** Metres to every side of `x` and `y`, counted from the middle of the scene. */
export interface Area {
    left: number;
    right: number;
    bottom: number;
    top: number;
}

const clamp = (value: number, most: number) => Math.min(most, Math.max(0, value));

/** The height at any spot of the page, `raise` times as high as it really is. */
export function heightsAt(
    { west, south, metres, count, heights }: Heights,
    middle: readonly [number, number],
    raise: number
): Height {
    const at = (column: number, row: number) => (heights[row * count + column] ?? 0) / 10;
    const lowest = Math.min(...heights) / 10;
    return (x, y) => {
        const u = clamp((x + middle[0] - west) / metres, count - 1.001);
        const v = clamp((y + middle[1] - south) / metres, count - 1.001);
        const [column, row] = [Math.floor(u), Math.floor(v)];
        const [p, q] = [u - column, v - row];
        const south2 = at(column, row) * (1 - p) + at(column + 1, row) * p;
        const north2 = at(column, row + 1) * (1 - p) + at(column + 1, row + 1) * p;
        return (south2 * (1 - q) + north2 * q - lowest) * raise;
    };
}

export async function loadPicture(address: string, sharpness: number): Promise<Texture> {
    const picture = await new TextureLoader().loadAsync(address);
    picture.colorSpace = SRGBColorSpace;
    picture.anisotropy = sharpness;
    return picture;
}

/** Contour lines every 5 m, a strong one every 25 m. They count real metres, also when the land is raised. */
function addContours(material: MeshLambertMaterial, raise: number, lowest: number) {
    material.onBeforeCompile = shader => {
        shader.vertexShader = `varying float vMetres;\n${shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>\nvMetres = position.y / ${raise.toFixed(1)} + ${lowest.toFixed(1)};`
        )}`;
        shader.fragmentShader = `varying float vMetres;
float mark(float each, float width) {
    float steps = vMetres / each;
    float away = abs(fract(steps - .5) - .5) / max(fwidth(steps), 1e-5);
    return 1. - smoothstep(width - .5, width + .7, away);
}
${shader.fragmentShader.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
float thin = mark(5., .4) * .28 * (1. - smoothstep(.2, .6, fwidth(vMetres / 5.)));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .05, .08), max(mark(25., .8) * .5, thin));`
)}`;
    };
}

interface LandOptions {
    area: Area;
    /** Metres between two points of the mesh. */
    step: number;
    height: Height;
    picture: Texture;
    raise: number;
    lowest: number;
    /** Left out, because finer land lies there. */
    hole?: Area;
}

/** Ground with a picture on it. */
export function makeLand({ area, step, height, picture, raise, lowest, hole }: LandOptions): Mesh {
    const columns = Math.round((area.right - area.left) / step);
    const rows = Math.round((area.top - area.bottom) / step);
    const positions: number[] = [];
    const uvs: number[] = [];
    const triangles: number[] = [];
    for (let row = 0; row <= rows; row++) {
        for (let column = 0; column <= columns; column++) {
            const [x, y] = [area.left + column * step, area.bottom + row * step];
            positions.push(x, height(x, y), -y);
            uvs.push(column / columns, row / rows);
        }
    }
    const isInHole = (column: number, row: number) => {
        if (hole === undefined) return false;
        const [x, y] = [area.left + (column + 0.5) * step, area.bottom + (row + 0.5) * step];
        return x > hole.left && x < hole.right && y > hole.bottom && y < hole.top;
    };
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            if (isInHole(column, row)) continue;
            const corner = row * (columns + 1) + column;
            const above = corner + columns + 1;
            triangles.push(corner, corner + 1, above + 1, corner, above + 1, above);
        }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    const material = new MeshLambertMaterial({ map: picture });
    addContours(material, raise, lowest);
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
}
