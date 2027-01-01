import { charcoal, hut } from './burner.ts';

import type { Colour } from './bag.ts';
import type { Pen } from './pen.ts';
import type { Line, Position } from '@urbarium/scene';

const WOOD: Colour = [130, 104, 76];
const WATTLE: Colour = [136, 112, 82];
const STONE: Colour = [168, 160, 144];
const STRAW: Colour = [204, 172, 112];
const LIME: Colour = [226, 222, 210];

export type Draw = (pen: Pen, radius: number, height: number) => void;

const well: Draw = (pen, radius, height) => {
    const stones = 14;
    for (let index = 0; index < stones; index++) {
        const turn = (index / stones) * 2 * Math.PI;
        const [u, v] = [(radius - 0.15) * Math.cos(turn), (radius - 0.15) * Math.sin(turn)];
        pen.box({ u, v, turn, size: [0.27, 0.37, height * pen.between(0.92, 1.02)], colour: [158, 152, 138] });
    }
    pen.box({ u: 0, v: 0, lift: 0.3, size: [radius, radius, 0.05], colour: [26, 32, 32] });
    for (const side of [-1, 1]) pen.box({ u: side * (radius + 0.1), v: 0, size: [0.13, 0.13, 1.7], colour: WOOD });
    pen.box({ u: 0, v: 0, lift: 1.62, size: [2 * radius + 0.5, 0.13, 0.13], colour: WOOD });
};

const dung: Draw = (pen, radius, height) => {
    for (let index = 0; index < 9; index++) {
        const [out, turn] = [index === 0 ? 0 : radius * 0.5, index * 2.4];
        const size = radius * 1.05;
        pen.lump({
            u: out * Math.cos(turn),
            v: out * Math.sin(turn),
            lift: 0.1,
            size: [size, size, height * (index === 0 ? 1.7 : 1.1)],
            colour: [96, 70, 48],
        });
    }
};

const oven: Draw = (pen, radius, height) => {
    pen.ball({ u: 0, v: 0, size: [2 * radius, 2 * radius, 2 * height], colour: [180, 140, 106] });
    pen.box({ u: radius * 0.92, v: 0, lift: 0.1, size: [0.3, 0.6, 0.55], colour: [40, 32, 28] });
};

const hives: Draw = (pen, radius) => {
    pen.box({ u: 0, v: 0, lift: 0.3, size: [2 * radius, 0.7, 0.09], colour: WOOD });
    for (const u of [-0.6, 0, 0.6])
        pen.ball({ u: u * radius, v: 0, lift: 0.4, size: [0.55, 0.55, 0.95], colour: STRAW });
};

const sheaves: Draw = (pen, radius, height) => {
    pen.ball({ u: 0, v: 0, lift: height * 0.3, size: [2 * radius, 2 * radius, height * 0.9], colour: STRAW });
    pen.cone({
        u: 0,
        v: 0,
        lift: height * 0.45,
        size: [2.1 * radius, 2.1 * radius, height * 0.6],
        colour: [190, 158, 100],
    });
};

/** Set into the slope: a ring of field stones with burnt lime on top and the fire hole downhill. */
const kiln: Draw = (pen, radius, height) => {
    const stones = 22;
    for (let row = 0; row < 5; row++) {
        for (let index = 0; index < stones; index++) {
            const turn = ((index + (row % 2) / 2) / stones) * 2 * Math.PI;
            const out = radius - 0.4 - row * 0.12;
            pen.box({
                u: out * Math.cos(turn),
                v: out * Math.sin(turn),
                turn,
                lift: row === 0 ? -1.4 : (row * height) / 5,
                size: [0.8, 0.95, height / 5 + (row === 0 ? 1.4 : 0)],
                colour: row > 2 ? [138, 116, 96] : STONE,
                isGrey: true,
            });
        }
    }
    pen.ball({ u: 0, v: 0, lift: height * 0.86, size: [radius * 1.5, radius * 1.5, 1.1], colour: LIME, isGrey: true });
    pen.box({ u: -radius + 0.25, v: 0, lift: 0.1, size: [0.5, 0.9, 1.1], colour: [34, 28, 26] });
};

const heap =
    (colour: Colour): Draw =>
    (pen, radius, height) => {
        for (let index = 0; index < 7; index++) {
            const [out, turn] = [index === 0 ? 0 : radius * 0.5, index * 1.05];
            const size = [radius * 1.1, radius * 1.1, height * (index === 0 ? 1.8 : 1.1)] as const;
            pen.lump({ u: out * Math.cos(turn), v: out * Math.sin(turn), lift: 0.05, size, colour, isGrey: true });
        }
    };

const herdsman: Draw = (pen, radius, height) => {
    pen.cone({ u: 0, v: 0, size: [2.2 * radius, 2 * radius, height * 0.86], colour: [112, 98, 84] });
    pen.ball({ u: 0, v: 0, lift: height * 0.9, size: [0.24, 0.24, 0.28], colour: [196, 156, 128] });
    pen.cone({ u: 0, v: 0, lift: height * 0.95, size: [0.42, 0.42, 0.14], colour: STRAW });
    pen.box({ u: radius + 0.15, v: 0, size: [0.05, 0.05, height * 1.05], colour: WOOD });
};

/** Round things by their kind. */
export const ROUND = {
    brunnen: well,
    misthaufen: dung,
    backofen: oven,
    bienenstand: hives,
    garbenhaufen: sheaves,
    hirte: herdsman,
    kalkofen: kiln,
    kalkhaufen: heap(LIME),
    schlackenhaufen: heap([66, 58, 54]),
    meiler: charcoal,
    koehlerhuette: hut,
    holzkohle: heap([44, 42, 42]),
    koehler: herdsman,
} as const satisfies Record<string, Draw>;

/** A cart with two wheels and a shaft. */
export function drawCart(pen: Pen, length: number, width: number) {
    pen.box({ u: 0, v: 0, lift: 0.8, size: [length, width * 0.85, 0.1], colour: [156, 128, 94] });
    for (const side of [-1, 1]) {
        pen.box({ u: 0, v: side * width * 0.42, lift: 0.88, size: [length, 0.06, 0.4], colour: WOOD });
        pen.box({
            u: length * 0.8,
            v: side * width * 0.25,
            lift: 0.72,
            size: [length * 0.7, 0.09, 0.09],
            colour: WOOD,
        });
        for (let index = 0; index < 4; index++) {
            pen.box({
                u: 0,
                v: side * width * 0.5,
                lift: 0.5,
                size: [1.16, 0.07, 0.2],
                colour: [104, 82, 60],
                tilt: (index * Math.PI) / 4,
            });
        }
    }
}

export function drawWood(pen: Pen, length: number, width: number, height: number) {
    const layers = Math.round(height / 0.18);
    const count = Math.round(length / 0.19);
    for (let layer = 0; layer < layers; layer++) {
        for (let index = 0; index < count; index++) {
            const u = -length / 2 + (index + 0.5 + (layer % 2) * 0.3) * 0.19;
            pen.box({ u, v: 0, lift: layer * 0.17, size: [0.16, width, 0.15], colour: [168, 138, 100] });
        }
    }
}

export function drawBeds(pen: Pen, length: number, width: number) {
    const greens: readonly Colour[] = [
        [112, 146, 98],
        [92, 126, 56],
        [142, 150, 78],
        [100, 132, 86],
        [82, 112, 52],
    ];
    const beds = Math.floor(width / 1.25);
    for (let bed = 0; bed < beds; bed++) {
        const v = (bed - (beds - 1) / 2) * 1.25;
        for (let u = -length / 2 + 0.4; u < length / 2 - 0.2; u += 0.5) {
            if (pen.random() < 0.12) continue;
            const size = pen.between(0.36, 0.6);
            pen.lump({ u, v, lift: 0.18, size: [size, size, size * 0.8], colour: greens[bed % 5] ?? WOOD });
        }
    }
}

export function drawBridge(pen: Pen, length: number, width: number) {
    const planks = Math.round(length / 0.45);
    for (let index = 0; index < planks; index++) {
        const u = -length / 2 + (index + 0.5) * (length / planks);
        pen.box({ u, v: 0, lift: 0.9, size: [0.4, width, 0.14], colour: [140, 116, 84] });
    }
    for (const side of [-1, 1]) {
        pen.box({ u: 0, v: side * width * 0.42, lift: 0.6, size: [length, 0.25, 0.3], colour: WOOD });
    }
}

/** Boards between posts across a brook. They stand less than a metre out of the water. */
export function drawWeir(pen: Pen, length: number, width: number, height: number) {
    pen.box({ u: 0, v: 0, lift: 0, size: [length, width * 0.35, height], colour: [140, 116, 84] });
    const posts = Math.round(length / 1.2);
    for (let index = 0; index <= posts; index++) {
        const u = -length / 2 + (index * length) / posts;
        pen.box({ u, v: width * 0.3, lift: 0, size: [0.2, 0.2, height + 0.3], colour: WOOD });
    }
}

/** An upright wheel with paddles, half in the water. */
export function drawWheel(pen: Pen, length: number, width: number) {
    const paddles = 12;
    for (let index = 0; index < paddles; index++) {
        const angle = (index / paddles) * Math.PI;
        const tilt = { tilt: angle, colour: WOOD };
        pen.box({ u: 0, v: 0, lift: length * 0.36, size: [length, width, 0.09], ...tilt });
    }
    pen.box({ u: 0, v: -width, lift: length * 0.36, size: [0.24, width * 3, 0.24], colour: WOOD });
}

/** Broken stone along the edge that is cut into the slope. The ground itself comes from the aerial view. */
export function drawQuarry(pen: Pen, length: number, width: number) {
    for (let index = 0; index < 70; index++) {
        const turn = pen.between(-1.9, 1.9);
        const out = pen.between(0.72, 0.98);
        const size = pen.between(0.6, 1.9);
        pen.box({
            u: (length / 2) * out * Math.cos(turn),
            v: (width / 2) * out * Math.sin(turn),
            turn: pen.between(0, 3),
            lift: -0.5,
            size: [size, size * 0.8, 0.5 + size * pen.between(0.4, 0.9)],
            colour: [184, 178, 162],
            isGrey: true,
        });
    }
}

/** Walks along a line in short steps, so fences and walls follow the ground. */
function steps(line: readonly Position[], size: number, draw: (from: Position, to: Position) => void) {
    for (const [index, end] of line.entries()) {
        const start = line[index - 1];
        if (start === undefined) continue;
        const count = Math.max(1, Math.round(Math.hypot(end[0] - start[0], end[1] - start[1]) / size));
        const at = (share: number): Position => [
            start[0] + (end[0] - start[0]) * share,
            start[1] + (end[1] - start[1]) * share,
        ];
        for (let step = 0; step < count; step++) draw(at(step / count), at((step + 1) / count));
    }
}

/** Posts with woven branches between them, or a wall of field stones. */
export function drawBarrier(penAt: (from: Position, turn: number) => Pen, { line, height = 1.1, width, kind }: Line) {
    const isWall = kind === 'mauer';
    steps(line, isWall ? 1.6 : 2.2, (from, to) => {
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const pen = penAt([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], Math.atan2(to[1] - from[1], to[0] - from[0]));
        const tilt = Math.atan2(pen.height(...to) - pen.height(...from), length);
        if (isWall) {
            const top = height * pen.between(0.92, 1.05);
            pen.box({ u: 0, v: 0, lift: -0.6, size: [length + 0.1, width, top + 0.6], colour: STONE, tilt });
            return;
        }
        for (const u of [-length / 2, 0]) {
            pen.box({ u, v: 0, lift: -0.2, size: [0.11, 0.11, pen.between(1.15, 1.4) * height + 0.1], colour: WOOD });
        }
        for (let row = 0; row < 5; row++) {
            const v = (row % 2 === 0 ? 1 : -1) * 0.04;
            pen.box({
                u: 0,
                v,
                lift: 0.08 + row * height * 0.19,
                size: [length + 0.1, 0.07, height * 0.16],
                colour: WATTLE,
                tilt,
            });
        }
    });
}
