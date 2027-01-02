import type { Colour } from './bag.ts';
import type { Pen } from './pen.ts';
import type { ThingKind } from '@urbarium/scene';

const COATS: Partial<Record<ThingKind, readonly Colour[]>> = {
    rind: [
        [140, 86, 54],
        [82, 62, 50],
        [156, 100, 66],
    ],
    pferd: [
        [120, 78, 52],
        [82, 62, 50],
    ],
    // Dark and bristly like a wild boar, the pink ones are younger.
    schwein: [
        [118, 92, 78],
        [96, 78, 68],
        [150, 118, 98],
    ],
    ferkel: [[140, 108, 88]],
    schaf: [[226, 220, 204]],
    huhn: [
        [164, 104, 60],
        [212, 200, 176],
        [88, 66, 52],
    ],
    gans: [[232, 226, 212]],
};

const coatOf = (pen: Pen, kind: ThingKind): Colour => {
    const coats = COATS[kind] ?? [];
    return coats[Math.floor(pen.random() * coats.length)] ?? [140, 110, 80];
};

/** Four legs, a body, a neck and a head. */
export function drawBeast(pen: Pen, kind: ThingKind, length: number, height: number) {
    const colour = coatOf(pen, kind);
    // White wool shows every tint, so all coats only get lighter or darker.
    const isGrey = true;
    const belly = height * (kind === 'schwein' || kind === 'ferkel' ? 0.52 : 0.68);
    pen.ball({ u: 0, v: 0, lift: belly, size: [length * 0.96, length * 0.36, length * 0.38], colour, isGrey });
    pen.ball({
        u: length * 0.38,
        v: 0,
        lift: belly + length * 0.1,
        size: [length * 0.32, length * 0.2, length * 0.26],
        colour,
        isGrey,
    });
    pen.ball({
        u: length * 0.56,
        v: 0,
        lift: belly + length * 0.14,
        size: [length * 0.3, length * 0.16, length * 0.18],
        colour,
        isGrey,
    });
    for (const u of [-0.32, 0.3]) {
        for (const v of [-0.1, 0.1]) {
            pen.box({ u: u * length, v: v * length, size: [length * 0.07, length * 0.07, belly], colour, isGrey });
        }
    }
}

export function drawBird(pen: Pen, kind: ThingKind, height: number) {
    const colour = coatOf(pen, kind);
    const length = height * 1.05;
    pen.ball({ u: 0, v: 0, lift: height * 0.55, size: [length, length * 0.52, length * 0.54], colour });
    pen.box({
        u: length * 0.42,
        v: 0,
        lift: height * 0.62,
        size: [length * 0.13, length * 0.13, height * 0.36],
        colour,
    });
    pen.ball({ u: length * 0.5, v: 0, lift: height, size: [length * 0.32, length * 0.2, length * 0.2], colour });
}
