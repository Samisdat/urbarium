import { ox, pig, sheep } from './beasts.ts';
import { BEARD, man, SHORT } from './folk.ts';
import { oak, sheaf, stack } from './goods.ts';
import { IRON, LINEN, pose, WIDE } from './pose.ts';
import { detail, dot, patch, place, solid, strand } from './stitch.ts';

/** Work outside, with the worker at 0 and the work to the right. */
export const FIELDWORK = {
    pfluegen:
        place(ox('madder', 'ochre'), 84, 0, 0.72) +
        strand('M18 -46L34 -10L60 -30', 'ochre', 3.4, 1.4) +
        solid('M28 -10L46 -6L34 6Z', IRON, 1) +
        detail('M-20 3q20 -6 40 0t40 0', 2) +
        man(
            'verdigris',
            'madder',
            pose(
                [
                    [12, -58],
                    [18, -46],
                ],
                [
                    [6, -54],
                    [16, -44],
                ],
                { neck: [4, -76], legs: WIDE }
            )
        ),
    saeen:
        man(
            'woad',
            'madder',
            pose(
                [
                    [14, -62],
                    [30, -52],
                ],
                [
                    [6, -52],
                    [12, -46],
                ]
            )
        ) +
        patch('M-3 -52Q12 -40 20 -52L16 -34Q4 -28 -4 -38Z', 'cream', 1.6) +
        detail('M35 -46v.1M40 -38v.1M37 -30v.1M48 -30v.1M44 -18v.1M54 -14v.1M38 -12v.1M60 -4v.1M48 -4v.1', 3.4),
    heuen:
        place(stack, 92, 0, 0.9) +
        strand('M-14 -30L48 -18', 'ochre', 2.6, 1.3) +
        solid('M46 -20Q74 -14 80 6Q62 -6 45 -14Z', LINEN, 1.8) +
        man(
            'verdigris',
            'ochre',
            pose(
                [
                    [20, -48],
                    [22, -25],
                ],
                [
                    [2, -50],
                    [-6, -30],
                ],
                { neck: [9, -74], legs: WIDE }
            )
        ),
    ernten:
        [48, 58, 68, 78, 88]
            .map(
                x =>
                    strand(`M${x} 0Q${x - 2} -26 ${x + 2} -48`, 'ochre', 2.2, 0.8) +
                    patch(`M${x - 1} -46q3 -14 7 -16q2 10 -3 17Z`, 'ochre', 1)
            )
            .join('') +
        man(
            'madder',
            'woad',
            pose(
                [
                    [30, -46],
                    [44, -32],
                ],
                [
                    [34, -50],
                    [50, -42],
                ],
                { hip: [-4, -42], neck: [18, -66] }
            )
        ) +
        detail('M46 -32Q62 -44 60 -24', 3),
    dreschen:
        place(sheaf, 76, 0, 0.5) +
        patch('M36 0Q38 -10 52 -7Q64 -13 78 -6Q92 -9 98 0Z', 'ochre', 1.8) +
        strand('M14 -72L44 -98', 'ochre', 2.4, 1.2) +
        strand('M46 -98L74 -78', 'madder', 4, 1.3) +
        man(
            'ochre',
            'verdigris',
            pose(
                [
                    [16, -66],
                    [20, -80],
                ],
                [
                    [8, -66],
                    [10, -66],
                ],
                { neck: [3, -76] }
            ),
            SHORT('madder')
        ),
    eichelmast:
        place(oak, 88, 0, 0.92) +
        place(pig('woad', 'ochre'), 52, 0, 0.72) +
        strand('M10 -66L44 -92', 'ochre', 2.4, 1.2) +
        man(
            'ochre',
            'madder',
            pose(
                [
                    [14, -62],
                    [24, -76],
                ],
                [
                    [-9, -54],
                    [-4, -42],
                ]
            )
        ),
    holz:
        strand('M62 0Q58 -40 66 -84', 'ochre', 9, 1.8) +
        strand('M64 -70Q78 -84 90 -82M62 -56Q50 -70 42 -96', 'ochre', 4, 1.5) +
        patch(
            'M82 -84q8 -12 18 -6q-2 12 -16 10ZM36 -96q0 -14 12 -14q4 10 -8 18ZM62 -84q2 -16 14 -16q2 14 -10 18Z',
            'verdigris',
            1.8
        ) +
        strand('M8 -64L46 -44', 'ochre', 2.4, 1.2) +
        solid('M42 -54L56 -50L52 -36L41 -42Z', LINEN, 1.8) +
        man(
            'woad',
            'ochre',
            pose(
                [
                    [14, -58],
                    [26, -54],
                ],
                [
                    [6, -60],
                    [12, -62],
                ]
            ),
            BEARD('madder')
        ),
    hueten:
        place(sheep('cream', 'woad'), 50, 0, 0.9) +
        place(sheep('cream', 'madder'), 92, 0, 0.7) +
        strand('M24 0V-88Q26 -98 34 -92', 'ochre', 2.4, 1.2) +
        man(
            'verdigris',
            'woad',
            pose(
                [
                    [12, -56],
                    [24, -60],
                ],
                [
                    [-8, -56],
                    [-9, -42],
                ]
            )
        ),
    fahren:
        patch('M36 -46H98L92 -18H42Z', 'buff', 2) +
        patch('M44 -46Q50 -62 62 -56Q74 -66 90 -46Z', 'ochre', 1.8) +
        [52, 84].map(x => dot(x, -13, 13, 'var(--yarn-madder)', 2) + dot(x, -13, 5, LINEN, 1.6)).join('') +
        strand('M6 -42L40 -32', 'ochre', 3, 1.3) +
        man(
            'ochre',
            'woad',
            pose(
                [
                    [12, -56],
                    [20, -40],
                ],
                [
                    [2, -54],
                    [8, -42],
                ],
                { neck: [-4, -76] }
            )
        ),
} as const;
