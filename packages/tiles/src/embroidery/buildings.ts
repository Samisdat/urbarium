import { detail, dot, gold, INK, patch, satin, shingles, solid, strand } from './stitch.ts';

import type { Dye, Outline } from './stitch.ts';

/** All motifs stand on y = 0 and are centred around x = 0. */
const arch = (x: number, bottom: number, height: number, r: number) =>
    `M${x - r} ${bottom}V${bottom - height}A${r} ${r} 0 0 1 ${x + r} ${bottom - height}V${bottom}Z`;

/** Bundles of straw run down the roof, a rod holds them below the ridge. */
const thatch =
    '<path d="M-11 -37L-24 -16M-5 -37L-11 -15M1 -37V-15M7 -37L13 -15M13 -37L26 -16" fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="5 2.5" opacity=".42"/>' +
    detail('M-18 -39H18', 1.6);

/** A farmhouse under a thick roof of straw that hangs low over the walls (ADR 0022). */
export const cottage = (walls: Dye, outline?: Outline) =>
    patch('M-24 0V-20H24V0Z', walls, 2.6, outline) +
    patch(
        'M-34 -13Q-35 -17 -32 -21L-17 -43Q-15 -46 -11 -46H11Q15 -46 17 -43L32 -21Q35 -17 34 -13Q17 -10 0 -10T-34 -13Z',
        'ochre',
        2.6,
        outline
    ) +
    thatch +
    solid(arch(0, 0, 6, 5), INK);

export const hall = (outline?: Outline) =>
    patch('M-52 0V-42H52V0Z', 'buff', 2.6, outline) +
    solid(arch(-32, 0, 20, 10) + arch(32, 0, 20, 10), satin('woad'), 2.4) +
    solid(arch(0, 0, 20, 10), INK, 2.4) +
    solid('M-52 -39H52V-34H-52Z', gold) +
    patch('M-60 -42L-44 -74H44L60 -42Z', 'madder', 2.6, outline) +
    shingles(-46, 46, -72, -46) +
    [-58, 58]
        .map(
            x =>
                patch(`M${x - 10} 0V-62H${x + 10}V0Z`, 'ochre', 2.6, outline) +
                patch(`M${x - 14} -62L${x} -90L${x + 14} -62Z`, 'woad', 2.6, outline) +
                solid(`M${x - 3} -34v-10h6v10Z`, INK) +
                dot(x, -93, 4, gold, 1.6)
        )
        .join('');

export const church = (outline?: Outline) =>
    patch('M-14 0V-42H58V0Z', 'cream', 2.6, outline) +
    patch('M-18 -40L-4 -66H48L64 -40Z', 'madder', 2.6, outline) +
    shingles(-4, 48, -64, -43) +
    solid([4, 24, 44].map(x => arch(x, -8, 12, 7)).join(''), satin('woad'), 2) +
    patch('M-48 0V-82H-14V0Z', 'buff', 2.6, outline) +
    patch('M-53 -80L-31 -118L-9 -80Z', 'woad', 2.6, outline) +
    solid(arch(-36, -56, 10, 4) + arch(-26, -56, 10, 4) + arch(-31, 0, 14, 7), INK) +
    strand('M-31 -118V-142M-41 -133H-21', 'ochre', 4.4, 1.8);

/**
 * A stone hall with its gable to the front and the lower synagogue of the women beside it.
 * It shows the type, not the building in Cologne. No tower, and no star: that became a sign of Judaism much later.
 */
export const synagogue = (outline?: Outline) =>
    patch('M42 0V-24H66V0Z', 'cream', 2.6, outline) +
    patch('M38 -22L42 -40H58L71 -22Z', 'madder', 2.6, outline) +
    solid(arch(55, -6, 7, 4), satin('woad'), 2) +
    patch('M-10 0V-46H44V0Z', 'cream', 2.6, outline) +
    solid(arch(22, -14, 14, 5) + arch(36, -14, 14, 5), satin('woad'), 2) +
    solid(arch(4, 0, 16, 7), INK) +
    patch('M-34 -84H26L49 -43H-10Z', 'madder', 2.6, outline) +
    shingles(-10, 28, -80, -46) +
    patch('M-58 0V-46L-34 -86L-10 -46V0Z', 'buff', 2.6, outline) +
    solid(arch(-44, -12, 18, 5) + arch(-24, -12, 18, 5), satin('woad'), 2) +
    dot(-34, -54, 6, satin('woad'), 2);

/** What is left of a tower: broken walls, no flag, stones around it. */
export const ruin = (outline?: Outline) =>
    patch('M-24 0V-58L-16 -66L-10 -50L-2 -56L4 -36L12 -40L17 -22H24V0Z', 'buff', 2.6, outline) +
    detail('M-24 -30H5', 2) +
    solid(arch(-10, -30, 9, 4), INK) +
    patch('M-46 0L-42 -10H-33L-29 0Z', 'buff', 2.2, outline) +
    patch('M30 0L33 -13L44 -11L48 0Z', 'buff', 2.2, outline);

export const tower = (outline?: Outline) =>
    patch('M-24 0V-78H-30V-98H-18V-90H-7V-98H7V-90H18V-98H30V-78H24V0Z', 'buff', 2.6, outline) +
    detail('M-24 -30H24M-24 -58H24', 2) +
    solid(arch(0, 0, 14, 7) + arch(-10, -38, 10, 4) + arch(10, -38, 10, 4), INK) +
    detail('M0 -98V-126', 3) +
    patch('M0 -126L30 -118L0 -108Z', 'vermilion', 2);
