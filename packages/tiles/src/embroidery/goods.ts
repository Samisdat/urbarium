import { detail, dot, patch, solid, strand } from './stitch.ts';

/** A bound sheaf, standing. */
export const sheaf =
    patch('M-20 0Q-4 -30 -24 -70Q-10 -90 0 -92Q12 -90 24 -70Q4 -30 20 0Q0 6 -20 0Z', 'ochre', 2.2) +
    detail('M-10 -2Q-2 -32 -12 -76M0 -2V-88M10 -2Q2 -32 12 -76', 1.5) +
    strand('M-9 -36Q0 -32 9 -36', 'madder', 4, 1.3);

export const stack =
    patch('M-28 0Q-34 -36 0 -54Q34 -36 28 0Q0 5 -28 0Z', 'weld', 2.2) +
    detail('M-18 -6q4 -18 12 -30M0 -4V-42M18 -6q-4 -18 -12 -30', 1.5);

/** An oak with a round crown, as simple as in the border of a calendar. */
export const oak =
    strand('M0 0Q4 -24 0 -56M0 -36Q-12 -46 -16 -60M0 -40Q12 -48 18 -60', 'ochre', 6, 1.6) +
    patch(
        'M-34 -60Q-40 -80 -22 -86Q-20 -106 0 -106Q20 -106 22 -86Q40 -80 34 -60Q20 -50 8 -58Q-4 -48 -14 -56Q-26 -50 -34 -60Z',
        'verdigris',
        2.2
    ) +
    detail('M-20 -72q6 -6 12 0M4 -68q6 -6 12 0M-6 -88q6 -6 12 0', 1.6);

export const apples =
    strand('M0 0Q-4 -24 0 -56M0 -36Q-12 -46 -16 -60M0 -40Q12 -48 18 -60', 'madder', 6, 1.6) +
    patch('M-32 -58Q-38 -84 -18 -92Q0 -106 18 -92Q38 -84 32 -58Q14 -48 0 -54Q-16 -48 -32 -58Z', 'weld', 2.2) +
    [
        [-18, -68],
        [-4, -84],
        [14, -78],
        [6, -64],
        [22, -66],
    ]
        .map(([x = 0, y = 0]) => dot(x, y, 4.2, 'var(--yarn-vermilion)', 1.5))
        .join('');

const LOGS = [
    [-22, -8],
    [0, -8],
    [22, -8],
    [-11, -26],
    [11, -26],
    [0, -44],
] as const;
export const logs = LOGS.map(
    ([x, y]) => dot(x, y, 10, 'var(--yarn-ochre)', 2.2) + dot(x, y, 5, 'var(--surface-card)', 1.4)
).join('');

export const lime =
    patch('M-34 0Q-24 -30 -6 -40Q10 -46 34 0Z', 'cream', 2.2) +
    detail('M-16 -10l6 -8l6 8M6 -14l5 -8l5 8M-6 -26l5 -6l5 6', 1.6);

export const hive =
    patch('M-26 -14Q-26 -60 0 -64Q26 -60 26 -14Z', 'ochre', 2.2) +
    detail('M-26 -26H26M-25 -38H25M-20 -50H20', 1.8) +
    solid('M-5 -14v-7q5 -5 10 0v7Z', 'var(--yarn-iron-gall)', 1) +
    strand('M-34 -11H34M-26 -9V0M26 -9V0', 'madder', 3.6, 1.3) +
    detail('M-34 -56v.1M36 -48v.1M28 -70v.1', 4);

/** Three heads of cabbage in a wattled bed. */
export const cabbage =
    [-22, 0, 22]
        .map(
            x =>
                patch(
                    `M${x - 12} -14Q${x - 16} -34 ${x} -36Q${x + 16} -34 ${x + 12} -14Z`,
                    x === 0 ? 'weld' : 'verdigris',
                    1.8
                ) + detail(`M${x} -14V-30M${x} -20l-7 -7M${x} -20l7 -7`, 1.4)
        )
        .join('') + patch('M-40 -14H40V0H-40Z', 'ochre', 2);
