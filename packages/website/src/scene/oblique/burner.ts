import type { Colour } from './bag.ts';
import type { Draw } from './fittings.ts';

/** Earth over smouldering wood, with vents around the foot and an open top. */
export const charcoal: Draw = (pen, radius, height) => {
    const soil: Colour = [92, 76, 62];
    pen.ball({ u: 0, v: 0, size: [2 * radius, 2 * radius, 2 * height], colour: soil, isGrey: true });
    for (let index = 0; index < 16; index++) {
        const turn = (index / 16) * 2 * Math.PI;
        const [u, v] = [radius * 0.92 * Math.cos(turn), radius * 0.92 * Math.sin(turn)];
        pen.lump({ u, v, lift: 0.1, size: [0.9, 0.9, 0.6], colour: [70, 58, 48], isGrey: true });
    }
    pen.ball({ u: 0, v: 0, lift: height * 0.93, size: [1, 1, 0.45], colour: [38, 34, 32], isGrey: true });
    // Smoke, thin and pale, drifting to the east
    for (let index = 0; index < 7; index++) {
        const size = 0.5 + index * 0.28;
        pen.lump({
            u: 0.2 + index * index * 0.11,
            v: index * 0.12,
            lift: height + 0.5 + index * 0.75,
            size: [size, size, size * 0.8],
            colour: [206, 206, 204],
            isGrey: true,
        });
    }
};

/** Poles leaning together, covered with turf. */
export const hut: Draw = (pen, radius, height) => {
    pen.cone({ u: 0, v: 0, size: [2 * radius, 2 * radius, height], colour: [112, 104, 72] });
    pen.box({ u: radius * 0.62, v: 0, size: [0.5, 0.8, 1.1], colour: [40, 34, 30] });
    for (let index = 0; index < 5; index++) {
        const turn = index * 1.26;
        const [u, v] = [0.12 * Math.cos(turn), 0.12 * Math.sin(turn)];
        pen.box({ u, v, lift: height * 0.88, size: [0.08, 0.08, 0.7], colour: [130, 104, 76], turn });
    }
};
