import { noise } from '../random.ts';

import type { Furlong, StripState } from '@urbarium/scene';

/** How many strips still have their sheaves, and how many are already cut among the oats. */
const SHEAVES = 0.22;
const EARLY = 0.16;

/**
 * What every strip looks like on 12 August. The plough goes through the fallow from one side, and what it has not reached
 * since the early summer is green again. A block of a single farm bears the same everywhere.
 */
export function statesOf(field: Furlong['field'], strips: number, seed: number, isCommon: boolean): StripState[] {
    const green = Math.round(strips * (0.45 + 0.3 * noise(seed, 1, 61)));
    const isFromLeft = noise(seed, 2, 61) < 0.5;
    return Array.from({ length: strips }, (_, strip) => {
        const lot = isCommon ? noise(strip, seed, 59) : noise(1, seed, 59);
        if (field === 'winterfeld') return lot < SHEAVES ? 'garben' : 'stoppeln';
        if (field === 'sommerfeld') return lot < EARLY ? 'garben' : 'reif';
        if (!isCommon) return lot < 0.5 ? 'unkraut' : 'gepfluegt';
        return (isFromLeft ? strip < green : strip >= strips - green) ? 'unkraut' : 'gepfluegt';
    });
}
