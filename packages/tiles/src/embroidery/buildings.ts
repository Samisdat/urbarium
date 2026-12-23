import { detail, dot, gold, INK, patch, satin, shingles, solid, strand } from './stitch.ts';

import type { Dye, Outline } from './stitch.ts';

/** All motifs stand on y = 0 and are centred around x = 0. */
const arch = (x: number, bottom: number, height: number, r: number) =>
    `M${x - r} ${bottom}V${bottom - height}A${r} ${r} 0 0 1 ${x + r} ${bottom - height}V${bottom}Z`;

export const cottage = (walls: Dye, roof: Dye, outline?: Outline) =>
    patch('M-24 0V-20H24V0Z', walls, 2.6, outline) +
    patch('M-31 -18L-18 -44H18L31 -18Z', roof, 2.6, outline) +
    shingles(-20, 20, -42, -24) +
    solid(arch(0, 0, 9, 6), INK);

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

export const tower = (outline?: Outline) =>
    patch('M-24 0V-78H-30V-98H-18V-90H-7V-98H7V-90H18V-98H30V-78H24V0Z', 'buff', 2.6, outline) +
    detail('M-24 -30H24M-24 -58H24', 2) +
    solid(arch(0, 0, 14, 7) + arch(-10, -38, 10, 4) + arch(10, -38, 10, 4), INK) +
    detail('M0 -98V-126', 3) +
    patch('M0 -126L30 -118L0 -108Z', 'vermilion', 2);
