import { BEARD, man } from './folk.ts';
import { flames, IRON, pose, REACH } from './pose.ts';
import { detail, patch, place, solid, strand } from './stitch.ts';

/** Work with fire and water. */
export const CRAFTS = {
    mahlen:
        patch('M44 -66H96V0H44Z', 'cream', 2) +
        patch('M38 -64L70 -92L102 -64Z', 'ochre', 2) +
        solid('M62 0V-26Q70 -36 78 -26V0Z', IRON, 1) +
        man(
            'woad',
            'ochre',
            pose(
                [
                    [14, -66],
                    [4, -82],
                ],
                [
                    [10, -62],
                    [6, -80],
                ],
                { hip: [-2, -44], neck: [10, -72] }
            )
        ) +
        patch('M-20 -72Q-24 -92 -6 -94Q10 -94 8 -82Q4 -66 -12 -66Z', 'buff', 2),
    koehlern:
        patch('M36 0Q40 -44 72 -50Q102 -44 106 0Z', 'ink', 2) +
        detail('M70 -54q-8 -10 2 -18t0 -18M82 -54q-6 -8 2 -14t0 -12', 2.2) +
        place(flames, 46, 0, 0.5) +
        strand('M4 -40L52 -38', 'ochre', 2.4, 1.2) +
        man(
            'madder',
            'ochre',
            pose(
                [
                    [14, -56],
                    [26, -40],
                ],
                [
                    [4, -54],
                    [12, -42],
                ]
            ),
            BEARD('ink')
        ),
    schmieden:
        solid('M34 -30H66L62 -22H56V-8H62V0H36V-8H44V-22Q36 -22 34 -30Z', 'var(--yarn-woad)', 2) +
        strand('M44 -33H62', 'vermilion', 3, 1.2) +
        place(flames, 88, 0, 1.3) +
        strand('M20 -84L40 -96', 'ochre', 2.4, 1.2) +
        solid('M34 -104L46 -98L42 -88L31 -94Z', IRON, 1.4) +
        man(
            'ochre',
            'madder',
            pose(
                [
                    [17, -68],
                    [22, -84],
                ],
                [
                    [20, -54],
                    [38, -36],
                ]
            ),
            BEARD('ink')
        ),
    brennen:
        patch('M44 0L52 -62H94L102 0Z', 'cream', 2.2) +
        detail('M50 -44H96M48 -24H98M62 -62V-44M80 -62V-44M72 -44V-24', 1.5) +
        solid('M62 0V-16Q73 -28 84 -16V0Z', IRON, 1.4) +
        place(flames, 72, 0, 0.8) +
        place(flames, 72, -62, 0.9) +
        strand('M2 -44L60 -12', 'ochre', 2.4, 1.2) +
        man('verdigris', 'madder', REACH),
} as const;
