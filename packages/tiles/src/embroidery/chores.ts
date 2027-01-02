import { girl, man, woman } from './folk.ts';
import { cabbage } from './goods.ts';
import { IRON, pose } from './pose.ts';
import { detail, dot, patch, place, solid, strand } from './stitch.ts';

/** What has to be done every day, and the small work on the fields. */
export const CHORES = {
    waschen:
        patch('M44 -34H104L98 0H50Z', 'ochre', 2.2) +
        detail('M46 -22H102', 2.4) +
        patch('M50 -34Q56 -48 68 -40Q80 -52 98 -34Z', 'cream', 1.8) +
        woman(
            'woad',
            pose(
                [
                    [16, -56],
                    [46, -42],
                ],
                [
                    [14, -54],
                    [58, -44],
                ]
            )
        ),
    wasser:
        strand('M62 0V-88M62 -84L108 -62', 'ochre', 4, 1.4) +
        detail('M104 -62V-30', 1.6) +
        patch('M94 -30H114L111 -12H97Z', 'buff', 1.8) +
        patch('M80 0V-14H126V0Z', 'cream', 2) +
        strand('M-14 -72H34', 'ochre', 2.6, 1.2) +
        detail('M34 -72V-34', 1.4) +
        woman(
            'madder',
            pose(
                [
                    [14, -66],
                    [26, -74],
                ],
                [
                    [-8, -54],
                    [-6, -44],
                ]
            )
        ) +
        patch('M24 -34H44L41 -14H27Z', 'woad', 1.8),
    kinder:
        patch('M52 -26H104Q100 -6 92 -6H64Q56 -6 52 -26Z', 'ochre', 2.2) +
        strand('M58 0Q78 -8 98 0', 'madder', 3, 1.2) +
        patch('M62 -26Q66 -42 82 -38Q96 -38 98 -26Z', 'cream', 1.8) +
        dot(66, -33, 6, 'var(--surface-card)', 1.6) +
        woman(
            'verdigris',
            pose(
                [
                    [16, -56],
                    [48, -34],
                ],
                [
                    [-8, -54],
                    [-4, -42],
                ]
            )
        ) +
        place(girl('ochre'), 120, 0, 0.8, true),
    garten:
        place(cabbage, 84, 0, 0.85) +
        strand('M6 -66L50 -4', 'ochre', 2.6, 1.2) +
        solid('M44 -12L60 -2L46 4Z', IRON, 1.2) +
        woman(
            'ochre',
            pose(
                [
                    [14, -60],
                    [24, -42],
                ],
                [
                    [8, -62],
                    [12, -56],
                ]
            )
        ),
    naehen:
        patch('M26 -58Q56 -50 84 -60L90 -8Q56 2 24 -10Z', 'verdigris', 2) +
        detail('M34 -50Q56 -44 80 -50M38 -40Q58 -34 80 -40', 1.4) +
        detail('M40 -66L56 -54', 2.4) +
        woman(
            'madder',
            pose(
                [
                    [16, -62],
                    [42, -68],
                ],
                [
                    [12, -58],
                    [34, -50],
                ]
            )
        ),
    jaeten:
        [52, 64, 76, 88, 100].map(x => strand(`M${x} 0Q${x - 2} -12 ${x + 1} -24`, 'weld', 2, 0.8)).join('') +
        patch('M58 -2q-10 -8 -4 -16q8 4 4 16ZM92 -2q10 -8 4 -16q-8 4 -4 16Z', 'verdigris', 1.5) +
        strand('M10 -60L50 -6', 'ochre', 2.4, 1.2) +
        detail('M50 -6l8 -2', 3.4) +
        man(
            'madder',
            'ochre',
            pose(
                [
                    [18, -52],
                    [32, -32],
                ],
                [
                    [14, -58],
                    [20, -48],
                ],
                { hip: [-2, -43], neck: [10, -71] }
            )
        ),
    misten:
        patch('M48 0Q52 -26 74 -30Q100 -28 108 0Z', 'ochre', 2.2) +
        detail('M58 -8l10 -6M74 -16l10 4M84 -6l10 -4', 1.8) +
        strand('M2 -46L54 -26', 'ochre', 2.6, 1.2) +
        detail('M54 -26l16 2M53 -28l16 -4M52 -22l14 8', 2.2) +
        man(
            'verdigris',
            'madder',
            pose(
                [
                    [14, -56],
                    [30, -36],
                ],
                [
                    [6, -54],
                    [12, -42],
                ]
            )
        ),
} as const;
