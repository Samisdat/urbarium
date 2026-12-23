/** Dyes of the embroidery. All colours come from the tokens (ADR 0003). */
export type Dye = 'madder' | 'vermilion' | 'woad' | 'lapis' | 'verdigris' | 'weld' | 'ochre' | 'buff' | 'cream' | 'ink';

const COLOR: Record<Dye, string> = {
    madder: 'var(--yarn-madder)',
    vermilion: 'var(--yarn-vermilion)',
    woad: 'var(--yarn-woad)',
    lapis: 'var(--yarn-lapis)',
    verdigris: 'var(--yarn-verdigris)',
    weld: 'var(--yarn-weld)',
    ochre: 'var(--yarn-ochre)',
    buff: 'var(--yarn-ochre)',
    cream: 'var(--surface-card)',
    ink: 'var(--yarn-iron-gall)',
};
export const INK = COLOR.ink;
const GOLD = 'var(--yarn-gilt)';

/** Outline stitches: long ones by default, looser ones for less certain things (ADR 0008). */
export type Outline = 'solid' | 'dashed' | 'dotted';
const OUTLINE: Record<Outline, string> = { solid: '7 1.2', dashed: '6 4.4', dotted: '0.1 4.6' };

export const satin = (dye: Dye) => `url(#satin-${dye})`;
export const gold = 'url(#gold)';

function satinPattern(dye: Dye): string {
    // Buff is undyed wool: ochre with a lot of linen in it.
    const wool = dye === 'buff' ? '<path d="M0 0H16V4H0Z" fill="var(--surface-card)" opacity=".55"/>' : '';
    return (
        `<pattern id="satin-${dye}" width="16" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">` +
        `<path d="M0 0H16V4H0Z" fill="${COLOR[dye]}"/>${wool}` +
        '<path d="M0 1H16" stroke="#fff" stroke-width="1.1" opacity=".2"/>' +
        '<path d="M0 3.4H16" stroke="#000" stroke-width=".8" opacity=".24"/>' +
        '<path d="M4 0V4" stroke="#000" opacity=".16"/></pattern>'
    );
}

/** Fills that the motifs refer to. They have to exist once per document. */
export const DEFS =
    (Object.keys(COLOR) as Dye[]).map(satinPattern).join('') +
    `<linearGradient id="gold" x2="1" y2="1"><stop stop-color="${GOLD}"/>` +
    `<stop offset=".45" stop-color="${GOLD}"/><stop offset="1" stop-color="${COLOR.ochre}"/></linearGradient>` +
    '<pattern id="diaper" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    `<path d="M0 0H44V44H0Z" fill="${GOLD}"/><path d="M0 0H44M0 0V44" stroke="var(--ink-gilt)" stroke-width="2.2"/>` +
    '<path d="M3 3H41M3 3V41" stroke="#fff" stroke-width="1.6" opacity=".45"/>' +
    `<circle cx="22" cy="22" r="4.5" fill="${COLOR.vermilion}"/>` +
    '<path d="M22 11v5M22 28v5M11 22h5M28 22h5" stroke="var(--ink-gilt)" stroke-width="2"/></pattern>';

const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

/** A satin-stitched shape with an ink outline. */
export const patch = (d: string, dye: Dye, width = 2.6, outline: Outline = 'solid') =>
    `<path d="${d}" fill="${satin(dye)}" stroke="${INK}" stroke-width="${width}" stroke-dasharray="${OUTLINE[outline]}" ${ROUND}/>`;

/** Ink details such as folds, doors and windows. */
export const detail = (d: string, width = 1.8) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" ${ROUND}/>`;
export const solid = (d: string, fill: string, width = 0) =>
    `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;

export const dot = (x: number, y: number, r: number, fill = INK, width = 0) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;

/** A thick strand with an ink edge: limbs, trunks, brooks. */
export const strand = (d: string, dye: Dye, width: number, edge = 2) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width + 2 * edge}" ${ROUND}/>` +
    `<path d="${d}" fill="none" stroke="${COLOR[dye]}" stroke-width="${width}" ${ROUND}/>`;

export const place = (motif: string, x: number, y: number, scale = 1, flip = false) =>
    `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${flip ? -scale : scale} ${scale})">${motif}</g>`;

/** Rows of little arcs: shingles and thatch. */
export function shingles(left: number, right: number, top: number, bottom: number): string {
    let d = '';
    for (let row = 0; top + 7 + row * 9 < bottom; row++) {
        for (let x = left + (row % 2) * 6; x < right - 6; x += 12) d += `M${x} ${top + 7 + row * 9}q6 8 12 0`;
    }
    return `<path d="${d}" fill="none" stroke="#000" stroke-width="1.6" opacity=".4"/>`;
}
