import { patch } from './stitch.ts';

import type { Limb2, Pose } from './folk.ts';

export const LINEN = 'var(--surface-card)';
export const IRON = 'var(--yarn-iron-gall)';
export const pose = (near: Limb2, far: Limb2, more: Omit<Pose, 'near' | 'far'> = {}): Pose => ({ near, far, ...more });
export const WIDE: NonNullable<Pose['legs']> = [
    [
        [12, -24],
        [18, 0],
    ],
    [
        [-8, -24],
        [-16, 0],
    ],
];
export const REACH = pose(
    [
        [14, -60],
        [30, -58],
    ],
    [
        [6, -58],
        [20, -50],
    ]
);
export const flames = patch('M0 0Q-8 -12 2 -24Q2 -14 8 -18Q16 -8 8 0Z', 'vermilion', 1.6);
