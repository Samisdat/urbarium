import { PENCE } from '@urbarium/data/economy';

import type { Entry, Flow, Good } from './book.ts';

/** Nothing is ever minus zero. */
const clean = (value: number, digits: number) => {
    const rounded = Number(value.toFixed(digits));
    return rounded === 0 ? 0 : rounded;
};
export const count = (value: number, digits = 0) =>
    clean(value, digits).toLocaleString('de-DE', { maximumFractionDigits: digits });
export const tonnes = (value: number) => `${count(value, 1)} t`;
/** A model is not exact to a single day. */
export const days = (value: number) => Math.round(value / 5) * 5;

/** With plus or minus, for what is left or missing. */
export function signed(value: number, digits = 1): string {
    const rounded = clean(value, digits);
    if (rounded === 0) return '±0';
    return `${rounded > 0 ? '+' : '−'}${count(Math.abs(rounded), digits)}`;
}

/** "5,2 t Korn", "114 Pfennige", "280 Tage". */
export function amountOf(good: Good, value: number): string {
    if (good === 'korn') return `${tonnes(value)} Korn`;
    if (good === 'arbeit') return `${count(days(value))} Tage`;
    if (good === 'vieh') return `${count(value)} Tiere`;
    return value >= PENCE ? `${count(value / PENCE, 1)} Mark` : `${count(value)} Pfennige`;
}

/** Silver is counted in marks. */
export const inMarks = ({ in: got, out }: Flow): Flow => {
    const convert = (entries: readonly Entry[]) =>
        entries.map(({ name, amount }) => ({ name, amount: amount / PENCE }));
    return { in: convert(got), out: convert(out) };
};
