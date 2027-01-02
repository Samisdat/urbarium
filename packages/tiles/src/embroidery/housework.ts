import { ox, pig, sheep } from './beasts.ts';
import { BEARD, man, woman } from './folk.ts';
import { flames, IRON, LINEN, pose, WIDE } from './pose.ts';
import { detail, dot, patch, place, solid, strand } from './stitch.ts';

/** Work in the house and the yard. */
export const HOUSEWORK = {
    backen:
        patch('M44 0Q40 -52 74 -54Q108 -52 104 0Z', 'madder', 2.2) +
        solid('M56 0V-18Q66 -34 78 -18V0Z', IRON, 1.4) +
        place(flames, 66, 0, 0.7) +
        strand('M2 -52L54 -22', 'ochre', 2.4, 1.2) +
        woman(
            'verdigris',
            pose(
                [
                    [14, -56],
                    [26, -40],
                ],
                [
                    [6, -54],
                    [12, -46],
                ]
            )
        ),
    maelzen:
        patch('M46 -46H96L90 -4Q70 2 52 -4Z', 'ochre', 2.2) +
        detail('M48 -36H94M50 -14H92', 2.6) +
        strand('M36 -74L62 -42', 'ochre', 2.6, 1.2) +
        patch('M50 -46Q56 -54 66 -50Q80 -56 92 -46Z', 'buff', 1.6) +
        woman(
            'woad',
            pose(
                [
                    [16, -62],
                    [36, -70],
                ],
                [
                    [14, -56],
                    [42, -62],
                ]
            )
        ),
    melken:
        place(ox('ochre', 'madder'), 66, 0, 0.82) +
        patch('M38 -14H58L55 0H41Z', 'buff', 1.8) +
        woman(
            'madder',
            pose(
                [
                    [16, -52],
                    [36, -30],
                ],
                [
                    [14, -50],
                    [44, -32],
                ]
            )
        ),
    scheren:
        place(sheep('cream', 'woad'), 62, 0, 1.1) +
        man(
            'madder',
            'verdigris',
            pose(
                [
                    [24, -50],
                    [42, -42],
                ],
                [
                    [26, -56],
                    [50, -48],
                ],
                { hip: [-2, -42], neck: [14, -70] }
            )
        ) +
        solid('M43 -44L60 -38L58 -34L44 -40Z', LINEN, 1.3),
    schlachten:
        place(pig('buff', 'madder'), 68, 0, 0.95) +
        strand('M18 -80L40 -94', 'ochre', 2.4, 1.2) +
        solid('M34 -102L46 -100L46 -86L36 -86Z', LINEN, 1.6) +
        man(
            'woad',
            'madder',
            pose(
                [
                    [16, -66],
                    [21, -82],
                ],
                [
                    [18, -54],
                    [34, -42],
                ],
                { legs: WIDE }
            ),
            BEARD('madder')
        ),
    spinnen:
        strand('M-2 -50L22 -100', 'ochre', 2.2, 1.2) +
        patch('M14 -100Q16 -116 28 -112Q32 -100 22 -92Z', 'cream', 1.8) +
        detail('M24 -94Q34 -76 32 -46', 1.4) +
        strand('M32 -46V-26', 'ochre', 2, 1) +
        dot(32, -32, 4, 'var(--yarn-madder)', 1.4) +
        woman(
            'madder',
            pose(
                [
                    [14, -60],
                    [30, -58],
                ],
                [
                    [6, -58],
                    [4, -60],
                ]
            )
        ) +
        place(sheep('cream', 'madder'), 76, 0, 0.8),
    weben:
        patch('M50 -84H92V-40H50Z', 'verdigris', 1.6) +
        detail('M50 -40V-10M56 -40V-10M62 -40V-10M68 -40V-10M74 -40V-10M80 -40V-10M86 -40V-10M92 -40V-10', 1) +
        strand('M44 0V-96H98V0', 'ochre', 4, 1.4) +
        detail('M50 -74H92M50 -62H92', 2) +
        woman(
            'ochre',
            pose(
                [
                    [16, -62],
                    [40, -60],
                ],
                [
                    [14, -56],
                    [42, -46],
                ]
            )
        ),
    honig:
        patch('M52 -30Q52 -62 72 -64Q92 -62 92 -30Z', 'ochre', 2) +
        detail('M53 -40H91M55 -50H89', 1.6) +
        solid('M68 -30v-6q4 -4 8 0v6Z', IRON, 1) +
        strand('M44 -28H100M52 -26V0M92 -26V0', 'madder', 3.4, 1.3) +
        detail('M46 -70v.1M104 -58v.1M98 -76v.1M60 -78v.1', 3.6) +
        woman(
            'woad',
            pose(
                [
                    [16, -58],
                    [36, -48],
                ],
                [
                    [14, -54],
                    [44, -38],
                ]
            )
        ),
} as const;
