import { gold, INK, patch, satin } from './stitch.ts';

import type { Dye } from './stitch.ts';
import type { Arms, Tincture } from '@urbarium/data';

const SHAPE = 'M-15 -17H15V0C15 11 7 17 0 21C-7 17 -15 11 -15 0Z';
const INNER = 'M-10 -12H10V0C10 7 5 11 0 14C-5 11 -10 7 -10 0Z';

const letter = (sign: string, fill: string) =>
    `<text y="8" fill="${fill}" font-family="Uncial Antiqua, Georgia, serif" font-size="20" text-anchor="middle">${sign}</text>`;

/** The shield of a lord, 30 × 38 around the centre. Signs are invented, for lords whose real arms nobody has found yet. */
export const shield = (dye: Dye, sign: string) =>
    `<path d="${SHAPE}" fill="${gold}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    patch(INNER, dye, 1.4) +
    letter(sign, 'var(--surface-card)');

/** An empty shield: nobody has found out yet who the lord was. */
export const emptyShield =
    `<path d="${SHAPE}" fill="var(--surface-card)" stroke="${INK}" stroke-width="2" stroke-dasharray="0.1 4" stroke-linecap="round"/>` +
    letter('?', INK);

const TINCTURES: Record<Tincture, string> = {
    gold,
    silber: satin('cream'),
    rot: satin('vermilion'),
    blau: satin('lapis'),
    schwarz: satin('ink'),
    gruen: satin('verdigris'),
};

type Charge = NonNullable<Arms['charge']>;
const filled = (d: string, fill: string, edge = 0.7) =>
    `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${edge}" stroke-linejoin="round"/>`;

function chequers(first: string, second: string): string {
    const squares = [0, 1, 2].flatMap(row =>
        [0, 1, 2, 3, 4, 5].map(column =>
            filled(`M${-15 + column * 5} ${-6.5 + row * 4}h5v4h-5Z`, (row + column) % 2 === 0 ? first : second, 0.4)
        )
    );
    return squares.join('');
}

/** A lion on its hind legs, looking to the left as heralds draw it, with a forked tail. */
const LION =
    'M-7 -13L-4 -15L-1 -14L2 -12L3 -8L2 -5L5 -2L7 2L6 6L8 9L7 13L3 13L4 11L2 8L-1 6L-2 9L-4 12L-3 14L-8 14L-7 12L-5 9L-5 5' +
    'L-4 1L-7 2L-9 5L-11 4L-9 0L-5 -2L-9 -3L-11 -1L-12 -3L-9 -6L-5 -6L-6 -8L-9 -8L-9 -10Z';
const TAIL = 'M6 5C12 5 8 -1 10 -4C11 -7 8 -9 9 -12M10 -4C13 -6 12 -9 13 -11';

const CHARGES: Record<Charge, (main: string, second: string) => string> = {
    kreuz: main => filled('M-3.5 -17H3.5V-5H15V0L14.6 2H3.5V18.6L0 21L-3.5 18.6V2H-14.6L-15 0V-5H-3.5Z', main),
    schachbalken: chequers,
    wechselzinnenbalken: main => filled('M-15 -4H-11V-8H-5V-4H1V-8H7V-4H15V4H10V8H4V4H-2V8H-8V4H-14.4L-15 0Z', main),
    loewe: main =>
        `<path d="${TAIL}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="${TAIL}" fill="none" stroke="${main}" stroke-width="1.8" stroke-linecap="round"/>` +
        filled(LION, main),
};

/** Real arms (ADR 0030). A seal shows no colours, so without them the figure is ink on linen. */
export function drawArms({ charge, colours }: Arms): string | undefined {
    if (charge === undefined) return undefined;
    const [ground, main, second] = (colours ?? ['silber', 'schwarz']).map(colour => TINCTURES[colour]);
    const ink = main ?? INK;
    return (
        `<path d="${SHAPE}" fill="${ground}"/>` +
        CHARGES[charge](ink, second ?? ink) +
        `<path d="${SHAPE}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
    );
}
