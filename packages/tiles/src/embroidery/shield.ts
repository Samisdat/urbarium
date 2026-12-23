import { gold, INK, patch } from './stitch.ts';

import type { Dye } from './stitch.ts';

const SHAPE = 'M-15 -17H15V0C15 11 7 17 0 21C-7 17 -15 11 -15 0Z';
const INNER = 'M-10 -12H10V0C10 7 5 11 0 14C-5 11 -10 7 -10 0Z';

const letter = (sign: string, fill: string) =>
    `<text y="8" fill="${fill}" font-family="Uncial Antiqua, Georgia, serif" font-size="20" text-anchor="middle">${sign}</text>`;

/** The shield of a lord, 30 × 38 around the centre. Signs are invented, not historical arms. */
export const shield = (dye: Dye, sign: string) =>
    `<path d="${SHAPE}" fill="${gold}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    patch(INNER, dye, 1.4) +
    letter(sign, 'var(--surface-card)');

/** An empty shield: nobody has found out yet who the lord was. */
export const emptyShield =
    `<path d="${SHAPE}" fill="var(--surface-card)" stroke="${INK}" stroke-width="2" stroke-dasharray="0.1 4" stroke-linecap="round"/>` +
    letter('?', INK);
