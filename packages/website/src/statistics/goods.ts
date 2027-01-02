import { count, tonnes } from '../economy/amounts.ts';

import type { Census } from './census.ts';
import type { Picture } from './Figure.tsx';
import type { Tally } from './tally.ts';

/** Where a number comes from. „gezeichnet“ is counted in the scene and no account knows it. */
export type Stamp = 'gerechnet' | 'angenommen' | 'erfunden' | 'gezeichnet' | 'Sammelzahl' | 'fehlt';

interface Good {
    name: string;
    picture: Picture;
    scale: number;
    /** Nothing while nobody has counted it. */
    amount?: number;
    unit?: 't';
    stamp: Stamp;
}

type Shown<Kind> = Pick<Good, 'name' | 'picture' | 'scale'> & { kind: Kind };
const BEASTS: readonly Shown<keyof Tally['herd']>[] = [
    { kind: 'pferd', name: 'Pferde', picture: 'pferd', scale: 0.8 },
    { kind: 'rind', name: 'Rinder', picture: 'rind', scale: 0.8 },
    { kind: 'schwein', name: 'Schweine', picture: 'schwein', scale: 0.95 },
    { kind: 'schaf', name: 'Schafe', picture: 'schaf', scale: 1 },
];
const THINGS: readonly Shown<keyof Census['things']>[] = [
    { kind: 'huhn', name: 'Hühner', picture: 'huhn', scale: 1.1 },
    { kind: 'gans', name: 'Gänse', picture: 'gans', scale: 1 },
    { kind: 'bienenstand', name: 'Bienenstände', picture: 'bienen', scale: 0.85 },
    { kind: 'obstbaum', name: 'Obstbäume', picture: 'obst', scale: 0.85 },
    { kind: 'garten', name: 'Gemüsegärten', picture: 'gemuese', scale: 0.95 },
];

export const goodsOf = ({ grain, herd, things, wood }: Tally): Good[] => [
    { name: 'Korn', picture: 'korn', scale: 0.9, amount: grain, unit: 't', stamp: 'gerechnet' },
    ...BEASTS.map(({ kind, ...good }): Good => ({ ...good, amount: herd[kind], stamp: 'angenommen' })),
    ...THINGS.map(({ kind, ...good }): Good =>
        things === undefined ? { ...good, stamp: 'fehlt' } : { ...good, amount: things[kind], stamp: 'gezeichnet' }
    ),
    { name: 'Holz', picture: 'holzstoss', scale: 0.95, amount: wood, unit: 't', stamp: 'angenommen' },
    { name: 'Kalk', picture: 'kalk', scale: 0.95, stamp: 'fehlt' },
];

/** „45,2 t“, „95“ or, for every ten people, „12,7“. */
export function quantity({ amount, unit }: Good, per?: number): string {
    if (amount === undefined) return 'fehlt';
    if (per !== undefined) return unit === 't' ? tonnes((amount / per) * 10) : count((amount / per) * 10, 1);
    return unit === 't' ? tonnes(amount) : count(amount);
}
