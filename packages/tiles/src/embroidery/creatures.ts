import { detail, dot, INK, patch, place, solid, strand } from './stitch.ts';

import type { Dye } from './stitch.ts';

const SKIN = 'var(--surface-card)';

const head = (y: number, hair: Dye) =>
    solid(`M-3 ${y + 12}V${y + 20}H6V${y + 12}Z`, SKIN, 2) +
    solid(
        `M-9 ${y - 2}C-9 ${y - 12} 11 ${y - 12} 11 ${y - 1}L14 ${y + 5}L11 ${y + 6}C11 ${y + 12} 5 ${y + 15} 0 ${y + 14}C-7 ${y + 13} -9 ${y + 6} -9 ${y - 2}Z`,
        SKIN,
        2.2
    ) +
    patch(
        `M-9 ${y + 6}C-14 ${y - 6} -8 ${y - 15} 2 ${y - 14}C9 ${y - 13} 12 ${y - 9} 11 ${y - 5}C5 ${y - 7} 0 ${y - 6} -4 ${y - 2}C-5 ${y + 2} -6 ${y + 5} -9 ${y + 6}Z`,
        hair,
        2
    ) +
    dot(6, y, 1.6);

/** A man in a tunic and cloak who points at something. */
export const tenant =
    patch('M-9 -30L-11 -4L-3 -4L-1 -28L4 -28L8 -4L16 -4L9 -30Z', 'verdigris') +
    patch('M-12 -4C-14 1 -4 1 1 0L-3 -5ZM7 -4C6 1 14 1 22 0L16 -5Z', 'ink', 1.5) +
    patch('M-10 -68C-15 -50 -17 -38 -19 -26C-8 -21 8 -21 19 -26C16 -42 14 -54 11 -68Z', 'madder') +
    detail('M-14 -45C-5 -41 6 -41 14 -45M-4 -40L-7 -24M5 -40L8 -24') +
    patch('M-10 -68C-22 -58 -28 -36 -27 -18C-20 -22 -14 -40 -6 -58Z', 'ochre') +
    patch('M8 -66C18 -62 26 -62 36 -68L39 -61C28 -52 18 -50 8 -54Z', 'madder') +
    detail('M37 -65L47 -72M38 -64L48 -66', 2.6) +
    head(-86, 'ochre');

const horse =
    strand('M30 -44L42 -28L36 -14', 'woad', 7.5) +
    strand('M-34 -46L-48 -24L-40 -2', 'woad', 7.5) +
    patch('M-46 -62C-66 -66 -70 -46 -64 -26C-60 -36 -58 -48 -44 -52Z', 'woad') +
    patch(
        'M-48 -58C-46 -72 -24 -74 0 -68C16 -65 24 -76 30 -92C34 -104 46 -110 54 -104L72 -88C74 -80 66 -78 60 -80L52 -82C52 -66 48 -52 40 -44C20 -34 -22 -34 -40 -42C-46 -46 -49 -52 -48 -58Z',
        'ochre'
    ) +
    patch('M31 -94C24 -88 20 -78 16 -68C26 -72 34 -84 36 -98Z', 'woad', 2) +
    patch('M46 -106L48 -118L54 -105Z', 'ochre', 2) +
    dot(55, -94, 2) +
    strand('M22 -42L28 -22L20 -2', 'ochre', 7.5) +
    strand('M-24 -42L-20 -22L-28 -2', 'ochre', 7.5) +
    '<path d="M62 -84L20 -72" fill="none" stroke="var(--yarn-vermilion)" stroke-width="2.6"/>';

export const rider =
    horse +
    patch('M-16 -70H18L14 -56H-12Z', 'vermilion') +
    patch('M-10 -118C-14 -100 -15 -88 -14 -74C-4 -70 8 -70 16 -76C13 -92 12 -104 11 -118Z', 'madder') +
    patch('M0 -82C10 -80 20 -66 22 -52L28 -42L16 -40L8 -56L-4 -68Z', 'verdigris') +
    patch('M-10 -118C-26 -110 -36 -94 -40 -78C-28 -82 -16 -92 -6 -108Z', 'woad') +
    patch('M8 -114C18 -108 24 -102 32 -98L30 -91C20 -92 10 -98 5 -104Z', 'madder') +
    head(-136, 'ink');

const lion = (coat: Dye, mane: Dye) => {
    const leg = (d: string) => strand(d, coat, 3.6, 1.7);
    return (
        leg('M-18 -10L-24 -1L-20 6') +
        leg('M12 -10L20 -4L28 -6') +
        leg('M-20 -15C-34 -14 -34 -30 -24 -30C-18 -30 -20 -22 -25 -23') +
        patch(
            'M-22 -16C-18 -24 0 -22 8 -24C10 -34 22 -38 30 -32L37 -26L30 -23C26 -14 18 -6 8 -8C-4 -10 -16 -6 -22 -16Z',
            coat,
            2
        ) +
        patch('M8 -24C8 -34 16 -39 24 -36C18 -30 20 -20 14 -14C10 -16 8 -20 8 -24Z', mane, 1.6) +
        leg('M-10 -10L-8 6') +
        leg('M6 -9L8 6') +
        dot(28, -29, 1.4)
    );
};

const bird = (feathers: Dye, wing: Dye) =>
    detail('M-3 -6L-6 8M4 -6L5 8M-10 8H-2M1 8H9', 2.2) +
    patch(
        'M-18 -10C-10 -24 6 -24 12 -16C17 -22 12 -34 20 -37C24 -38 27 -36 28 -34L35 -31L27 -29C27 -18 18 -5 4 -4C-6 -3 -14 -6 -32 0L-28 -8Z',
        feathers,
        2
    ) +
    patch('M-22 -6C-14 -18 0 -20 6 -13C2 -8 -10 -8 -22 -6Z', wing, 1.6) +
    dot(23, -33, 1.4);

/** One repeat of the border strip, FRIEZE.width × FRIEZE.height, seamless to both sides. */
export const FRIEZE = { width: 480, height: 72 } as const;
export const frieze = ((): string => {
    const dyes = ['madder', 'woad', 'verdigris', 'ochre'] as const;
    const beasts = [
        lion('madder', 'woad'),
        lion('woad', 'verdigris'),
        bird('verdigris', 'ochre'),
        bird('ochre', 'madder'),
    ];
    const cell = FRIEZE.width / beasts.length;
    const cord = (y: number) =>
        `<path d="M0 ${y}H${FRIEZE.width}" stroke="${INK}" stroke-width="6"/>` +
        `<path d="M0 ${y}H${FRIEZE.width}" stroke="var(--yarn-madder)" stroke-width="3" stroke-dasharray="8.5 1.5"/>`;
    const bars = [0, 1, 2, 3, 4].map(index => {
        const lean = index % 2 === 0 ? 8 : -8;
        const x = index * cell;
        const dye = dyes[index % 4] ?? 'madder';
        return `<path d="M${x - lean - 5} 65L${x + lean - 5} 7M${x - lean + 6} 65L${x + lean + 6} 7" stroke="var(--yarn-${dye})" stroke-width="4" stroke-dasharray="8 1.5"/>`;
    });
    return (
        bars.join('') +
        beasts.map((beast, index) => place(beast, (index + 0.5) * cell, 56, 1.1, index % 2 === 1)).join('') +
        cord(4) +
        cord(68)
    );
})();
