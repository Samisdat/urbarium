import { detail, dot, patch, solid, strand } from './stitch.ts';

import type { Dye } from './stitch.ts';

/** The legs of the far side have another colour. That is how the embroidery shows depth. */
const legs = (near: readonly string[], far: readonly string[], coat: Dye, shade: Dye, width: number) =>
    far.map(d => strand(d, shade, width, 1.4)).join('') + near.map(d => strand(d, coat, width, 1.4)).join('');
const hooves = (points: readonly (readonly [number, number])[]) =>
    points.map(([x, y]) => solid(`M${x - 3} ${y - 3}h6l2 4h-9Z`, 'var(--yarn-iron-gall)', 0.8)).join('');

export const horse = (coat: Dye, shade: Dye) =>
    detail('M-38 -44Q-52 -40 -48 -18', 5) +
    legs(
        ['M-30 -36L-36 -20L-30 0', 'M20 -36L30 -22L26 -2'],
        ['M-22 -34L-18 -18L-22 0', 'M26 -38L42 -30L46 -12'],
        coat,
        shade,
        5
    ) +
    hooves([
        [-30, 0],
        [26, -2],
        [-22, 0],
        [46, -12],
    ]) +
    patch(
        'M-38 -46Q-34 -56 -18 -52Q2 -48 14 -56Q24 -80 38 -84L40 -90L45 -84Q52 -76 62 -66Q62 -58 54 -60L44 -64Q40 -46 30 -34Q4 -24 -24 -30Q-40 -32 -38 -46Z',
        coat,
        2.2
    ) +
    patch('M12 -56Q20 -84 38 -88Q32 -70 22 -52Z', shade, 1.6) +
    dot(47, -75, 1.5);

export const ox = (coat: Dye, shade: Dye) =>
    detail('M-38 -46Q-50 -40 -46 -20l-4 8', 2.4) +
    legs(
        ['M-30 -32L-34 -16L-30 0', 'M22 -30L26 -14L24 0'],
        ['M-20 -30L-18 -14L-20 0', 'M32 -32L40 -18L38 0'],
        coat,
        shade,
        6
    ) +
    hooves([
        [-30, 0],
        [24, 0],
        [-20, 0],
        [38, 0],
    ]) +
    patch(
        'M-40 -46Q-34 -56 -16 -52Q10 -54 30 -60Q42 -66 50 -58L62 -44Q62 -36 54 -37Q44 -38 40 -30Q10 -20 -26 -26Q-42 -28 -40 -46Z',
        coat,
        2.2
    ) +
    solid('M44 -62Q40 -76 52 -80Q48 -70 52 -60Z', 'var(--surface-card)', 1.6) +
    dot(51, -52, 1.5);

export const pig = (coat: Dye, shade: Dye) =>
    detail('M-30 -28q-9 -1 -6 -8q6 0 2 6', 2) +
    legs(['M-20 -14V0', 'M12 -14V0'], ['M-12 -14V0', 'M20 -14V0'], coat, shade, 4.4) +
    hooves([
        [-20, 0],
        [12, 0],
        [-12, 0],
        [20, 0],
    ]) +
    patch('M-30 -26Q-26 -38 -8 -38Q12 -40 22 -32L44 -18L42 -12L30 -12Q20 -8 4 -9Q-30 -6 -30 -26Z', coat, 2.2) +
    detail('M-26 -33l2 -5M-18 -37l2 -5M-10 -39l2 -5M-2 -39l2 -5M6 -39l2 -5', 1.8) +
    patch('M18 -32L30 -38L28 -24Z', shade, 1.5) +
    dot(33, -21, 1.3);

export const sheep = (coat: Dye, shade: Dye) =>
    legs(['M-16 -14V0', 'M12 -14V0'], ['M-8 -14V0', 'M19 -14V0'], shade, shade, 3) +
    patch(
        'M-26 -24Q-32 -34 -22 -36Q-18 -44 -9 -40Q-1 -46 6 -40Q16 -42 18 -34Q26 -28 20 -20Q14 -8 4 -12Q-4 -6 -12 -11Q-26 -10 -26 -24Z',
        coat,
        2.2
    ) +
    detail('M-18 -28q4 -4 8 0M-6 -32q4 -4 8 0M-10 -20q4 -4 8 0M4 -22q4 -4 8 0', 1.6) +
    patch('M16 -36Q24 -46 32 -40L40 -30Q40 -24 34 -25L22 -25Z', shade, 2) +
    detail('M20 -40q-6 -2 -6 4', 2) +
    dot(31, -35, 1.2, 'var(--surface-card)');

export const hen = (coat: Dye, shade: Dye) =>
    strand('M-2 -8V0h5M5 -8V0h5', 'ochre', 1.4, 0.8) +
    patch('M-22 -30Q-14 -14 -6 -22Q8 -18 10 -32Q12 -40 18 -38L24 -34L18 -32Q20 -10 2 -8Q-16 -8 -22 -30Z', coat, 2) +
    patch('M-10 -18Q0 -24 8 -18Q2 -10 -6 -12Z', shade, 1.5) +
    solid('M12 -39q0 -7 3 -4q3 -4 3 1q4 -1 1 4Z', 'var(--yarn-vermilion)', 1) +
    dot(16, -35, 1.1);

export const goose = (coat: Dye, shade: Dye) =>
    strand('M-4 -8V0h6M6 -8V0h6', 'ochre', 1.6, 0.8) +
    patch(
        'M-26 -22Q-12 -26 4 -24Q14 -26 14 -42Q14 -54 22 -54Q28 -54 28 -48L38 -46L28 -43Q22 -42 22 -32Q24 -8 2 -8Q-18 -8 -26 -22Z',
        coat,
        2
    ) +
    patch('M-16 -19Q0 -24 10 -17Q2 -9 -8 -12Z', shade, 1.5) +
    dot(23, -49, 1.2);
