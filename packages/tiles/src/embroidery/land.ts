import { patch, strand } from './stitch.ts';

import type { Dye } from './stitch.ts';

const LEAVES = [
    [-30, -90],
    [30, -90],
    [0, -106],
] as const;

/** The braided tree of the Bayeux embroidery, about 80 × 140. */
export const tree = (leaves: Dye, left: Dye, right: Dye) =>
    strand('M-6 0C-8 -20 14 -34 6 -56C0 -72 -22 -70 -28 -84', left, 8) +
    strand('M6 0C10 -18 -14 -34 -6 -56C0 -72 22 -70 28 -84', right, 8) +
    strand('M0 -52C-2 -70 2 -84 0 -98', left, 6) +
    LEAVES.map(([x, y]) =>
        patch(
            `M${x} ${y + 8}C${x - 8} ${y + 2} ${x - 20} ${y + 4} ${x - 18} ${y - 6}C${x - 14} ${y - 12} ${x - 8} ${y - 10} ${x - 7} ${y - 10}` +
                `C${x - 12} ${y - 22} ${x - 2} ${y - 30} ${x} ${y - 30}C${x + 2} ${y - 30} ${x + 12} ${y - 22} ${x + 7} ${y - 10}` +
                `C${x + 8} ${y - 10} ${x + 14} ${y - 12} ${x + 18} ${y - 6}C${x + 20} ${y + 4} ${x + 8} ${y + 2} ${x} ${y + 8}Z`,
            leaves,
            2.2
        )
    ).join('');

/** Three nested bows, about 120 × 50. */
export const hill = (dyes: readonly Dye[]) =>
    dyes
        .map((dye, index) => {
            const at = (value: number) => Math.round(value * (1 - index * 0.28));
            return patch(
                `M${at(-58)} 0C${at(-46)} ${at(-44)} ${at(-10)} ${at(-56)} ${at(10)} ${at(-44)}C${at(34)} ${at(-34)} ${at(52)} ${at(-20)} ${at(60)} 0Z`,
                dye,
                2
            );
        })
        .join('');

/** Strips of a common field, 88 × 50 around the centre. */
export const field = (dyes: readonly Dye[]) =>
    dyes.map((dye, index) => patch(`M-44 ${-25 + index * 10}H44V${-15 + index * 10}H-44Z`, dye, 1.8)).join('');
