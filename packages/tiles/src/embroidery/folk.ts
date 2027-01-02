import { detail, dot, patch, solid, strand } from './stitch.ts';

import type { Dye } from './stitch.ts';

type Point = readonly [number, number];
/** Shoulder or hip, then elbow or knee, then hand or foot. */
type Limb = readonly [Point, Point, Point];
/** Without the joint at the body. */
export type Limb2 = readonly [Point, Point];

const LINEN = 'var(--surface-card)';
const line = (points: readonly Point[]) =>
    points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join('');

/** Long fingers, because in the embroidery everybody talks with their hands. */
const hand = ([x, y]: Point) => solid(`M${x - 3} ${y - 2}q3 -3 6 -1l5 -1q1 2 -3 3q-1 4 -5 4q-4 -1 -3 -5Z`, LINEN, 1.4);
const arm = (limb: Limb, dye: Dye) => strand(line(limb), dye, 6, 1.6) + hand(limb[2]);
const leg = (limb: Limb, dye: Dye) => {
    const [x, y] = limb[2];
    return (
        strand(line(limb), dye, 4.6, 1.5) + solid(`M${x - 3} ${y - 3}h6l6 4q0 2 -2 2h-10Z`, 'var(--yarn-iron-gall)', 1)
    );
};

/** In profile, as all of them are. The face stays linen. */
const head = ([x, y]: Point, hair: string) =>
    `<g transform="translate(${x} ${y})">` +
    solid('M-4 14V6Q-9 1 -7 -5Q-4 -11 3 -10Q8 -9 8 -4L11.500 1L8.500 2.500L8.500 6Q7 9.500 3 9V14Z', LINEN, 1.6) +
    hair +
    `${dot(5, -2.5, 1.2)}</g>`;
export const SHORT = (dye: Dye) => patch('M-8 5Q-12 -10 1 -12.500Q9 -12 8.500 -6Q1 -7.500 -1 -1L-4 6Z', dye, 1.6);
const LONG = (dye: Dye) => patch('M-9 15Q-13 -10 1 -12.500Q9 -12 8.500 -6Q1 -7 -1 0L-3 15Z', dye, 1.6);
export const BEARD = (dye: Dye) => SHORT(dye) + patch('M0 5Q5 7 9 4Q11 12 6 17Q0 14 0 5Z', dye, 1.4);
const TONSURE = (dye: Dye) => patch('M-8 5Q-11 -5 -6 -7Q2 -5 8 -7Q3 -1 -1 0L-4 6Z', dye, 1.6);
const VEIL = patch('M-11 21Q-13 -8 1 -13Q10 -12 9 -6Q3 -7 2 0Q1 7 8 10Q10 16 4 22Q-4 18 -11 21Z', 'cream', 1.8);

export interface Pose {
    /** The hips, the neck and the head. Without them somebody stands upright. */
    hip?: Point;
    neck?: Point;
    near: Limb2;
    far: Limb2;
    legs?: readonly [Limb2, Limb2];
}
const STEP: Required<Pose>['legs'] = [
    [
        [6, -24],
        [10, 0],
    ],
    [
        [-5, -24],
        [-11, 0],
    ],
];
const TALK: Pose = {
    near: [
        [10, -56],
        [22, -66],
    ],
    far: [
        [-9, -54],
        [-4, -42],
    ],
};

/** A man in a belted tunic down to the knees, with hose of another colour. */
export function man(tunic: Dye, hose: Dye, pose: Pose = TALK, hair: string = SHORT('ochre')): string {
    const { hip = [0, -44], neck = [0, -78], near, far, legs = STEP } = pose;
    const [hx, hy] = hip;
    const [nx, ny] = neck;
    const [front, back] = legs;
    const skirt = hy + 20;
    return (
        arm([[nx + 1, ny + 7], ...far], tunic) +
        leg([hip, ...back], hose) +
        leg([hip, ...front], hose) +
        patch(
            `M${nx - 7} ${ny + 2}Q${nx} ${ny - 2} ${nx + 7} ${ny + 3}L${hx + 8} ${hy}L${hx + 15} ${skirt}Q${hx} ${skirt + 5} ${hx - 14} ${skirt}L${hx - 8} ${hy}Z`,
            tunic,
            2
        ) +
        detail(
            `M${hx - 8} ${hy - 1}Q${hx} ${hy + 2} ${hx + 8} ${hy}M${hx - 3} ${hy + 3}L${hx - 6} ${skirt}M${hx + 4} ${hy + 3}L${hx + 7} ${skirt}`,
            1.5
        ) +
        head([nx + 1, ny - 12], hair) +
        arm([[nx - 1, ny + 8], ...near], tunic)
    );
}

/** A woman in a long gown and a veil. */
export function woman(gown: Dye, pose: Pick<Pose, 'near' | 'far'> = TALK, hair: string = VEIL): string {
    return (
        solid('M4 -3h9l5 4h-14Z', 'var(--yarn-iron-gall)', 1) +
        arm([[1, -71], ...pose.far], gown) +
        patch('M-7 -76Q0 -80 7 -75L8 -46Q11 -20 17 -2Q0 3 -17 -1Q-10 -22 -8 -46Z', gown, 2) +
        detail('M-8 -46Q0 -43 8 -46M-3 -42Q-6 -20 -9 -3M4 -42Q7 -20 8 -3', 1.5) +
        head([1, -90], hair) +
        arm([[-1, -70], ...pose.near], gown)
    );
}

const GROWN = {
    near: [
        [9, -55],
        [16, -48],
    ],
    far: [
        [-8, -55],
        [-9, -42],
    ],
} satisfies Pose;
const small = (motif: string) => `<g transform="scale(.64)">${motif}</g>`;

/** Somebody for every life. They differ in colour only to look like a crowd. */
export const boy = (tunic: Dye, hose: Dye) => small(man(tunic, hose, GROWN, SHORT('ochre')));
export const girl = (gown: Dye) => small(woman(gown, GROWN, LONG('ochre')));
export const oldMan = (tunic: Dye, hose: Dye) =>
    strand('M24 0V-62', 'ochre', 2.4, 1.2) +
    man(
        tunic,
        hose,
        {
            neck: [5, -75],
            near: [
                [13, -56],
                [24, -54],
            ],
            far: [
                [-4, -54],
                [2, -44],
            ],
        },
        BEARD('cream')
    );
/** Old, with a stick. */
export const oldWoman = (gown: Dye) =>
    strand('M22 0V-60', 'ochre', 2.4, 1.2) +
    woman(gown, {
        near: [
            [11, -58],
            [22, -52],
        ],
        far: [
            [-8, -54],
            [-4, -42],
        ],
    });
export const priest = (gown: Dye) => woman(gown, TALK, TONSURE('ochre'));
