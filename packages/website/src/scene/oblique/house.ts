import { Color } from 'three';

import type { Colour } from './bag.ts';
import type { Pen } from './pen.ts';
import type { Box } from '@urbarium/scene';

const WOOD: Colour = [104, 82, 60];
const CLAY: Colour = [186, 164, 130];
const STONE: Colour = [168, 160, 144];
const DARK: Colour = [58, 44, 34];
const THATCH: readonly Colour[] = [
    [196, 172, 130],
    [212, 184, 134],
    [184, 158, 118],
    [200, 176, 132],
];
const ROOF = { schiefer: [112, 112, 116], schindel: [150, 128, 104] } as const satisfies Record<string, Colour>;
const WALLS = { lehm: CLAY, holz: WOOD, stein: STONE } as const;
/** Metres of roof for one repeat of the straw picture. */
const STRAW = 4;
/** The foot of a wall reaches this deep, so no slope shows a gap. */
const FOOT = 2;

type Corner = readonly [along: number, up: number, across: number, s: number, t: number];

export interface Shape {
    size: readonly [length: number, width: number];
    eave: number;
    ridge: number;
    hip: number;
    wall: keyof typeof WALLS;
    roof: Box['roof'];
}

/** Two slopes and two ends. With a hip the ends lean in, without one they are gables. */
function drawRoof(pen: Pen, { size: [length, width], eave, ridge, hip }: Shape, colour: Colour) {
    const { roofs } = pen.batch;
    const base = pen.height(pen.x, pen.y);
    const tone = new Color().setRGB(colour[0] / 255, colour[1] / 255, colour[2] / 255, 'srgb');
    const [L, W] = [length / 2, width / 2];
    const top = Math.max(0, L - (hip * width) / 2);
    const slope = Math.hypot(W, ridge - eave);
    const end = Math.hypot(L - top, ridge - eave);
    const face = (...corners: Corner[]) => {
        const points = corners.map(([u, up, v]) => {
            const [x, y] = pen.place(u, v);
            return [x, base + up, -y] as const;
        });
        for (let index = 1; index < corners.length - 1; index++) {
            const [a, b, c] = [points[0], points[index], points[index + 1]];
            if (a === undefined || b === undefined || c === undefined) continue;
            const [p, q] = [
                [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const,
                [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const,
            ];
            const normal = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]] as const;
            const size = Math.hypot(...normal);
            if (size < 1e-6) continue;
            for (const at of [0, index, index + 1]) {
                roofs.positions.push(...(points[at] ?? a));
                roofs.normals.push(normal[0] / size, normal[1] / size, normal[2] / size);
                roofs.uvs.push((corners[at]?.[3] ?? 0) / STRAW, (corners[at]?.[4] ?? 0) / STRAW);
                roofs.colours.push(tone.r, tone.g, tone.b);
            }
        }
    };
    face([-L, eave, -W, -L, 0], [L, eave, -W, L, 0], [top, ridge, 0, top, slope], [-top, ridge, 0, -top, slope]);
    face([L, eave, W, -L, 0], [-L, eave, W, L, 0], [-top, ridge, 0, top, slope], [top, ridge, 0, -top, slope]);
    face([L, eave, -W, -W, 0], [L, eave, W, W, 0], [top, ridge, 0, 0, end]);
    face([-L, eave, W, -W, 0], [-L, eave, -W, W, 0], [-top, ridge, 0, 0, end]);
}

/** The posts and rails of a wall of wattle and clay. */
function drawTimber(pen: Pen, length: number, width: number, eave: number) {
    const post = (u: number, v: number) => pen.box({ u, v, lift: -0.4, size: [0.2, 0.2, eave + 0.6], colour: WOOD });
    const [along, across] = [Math.round(length / 2.3), Math.max(2, Math.round(width / 2.3))];
    for (const side of [-1, 1]) {
        for (let index = 0; index <= along; index++) post(-length / 2 + (length * index) / along, (side * width) / 2);
        for (let index = 1; index < across; index++) post((side * length) / 2, -width / 2 + (width * index) / across);
        pen.box({ u: 0, v: (side * width) / 2, lift: 0.95, size: [length, 0.16, 0.16], colour: WOOD });
        pen.box({ u: (side * length) / 2, v: 0, lift: 0.95, size: [0.16, width, 0.16], colour: WOOD });
    }
}

export function drawHouse(
    pen: Pen,
    shape: Shape,
    doors: readonly (readonly [u: number, side: number, width: number])[]
) {
    const { size, eave, ridge, hip, wall, roof = 'stroh' } = shape;
    const colour = roof === 'stroh' ? (THATCH[Math.floor(pen.random() * THATCH.length)] ?? CLAY) : ROOF[roof];
    drawRoof(pen, shape, pen.vary(colour, 0.05));
    const top = size[0] - hip * size[1];
    if (top > 1)
        pen.box({
            u: 0,
            v: 0,
            lift: ridge - 0.16,
            size: [top + 0.4, 0.6, 0.28],
            colour: [colour[0] * 0.72, colour[1] * 0.72, colour[2] * 0.72],
        });

    const overhang = wall === 'stein' ? 0.4 : 1;
    const [length, width] = [size[0] - overhang, size[1] - overhang];
    // The wall follows the height in the middle of the house, like the roof does.
    pen.box({ u: 0, v: 0, lift: -FOOT, size: [length, width, eave + FOOT + 0.25], colour: WALLS[wall] });
    if (wall === 'lehm') drawTimber(pen, length, width, eave);
    if (wall === 'stein') {
        for (const u of [-length / 3, 0, length / 3]) {
            for (const side of [-1, 1]) {
                pen.box({ u, v: (side * width) / 2, lift: eave * 0.55, size: [0.5, 0.14, 1], colour: DARK });
            }
        }
    }
    for (const [u, side, gap] of doors) {
        pen.box({ u, v: (side * width) / 2, size: [gap, 0.34, gap > 1.5 ? 2 : 1.7], colour: DARK });
    }
}
