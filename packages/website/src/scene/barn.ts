import { GRAINS, harvestIn } from '@urbarium/data';

/** The tithe that a manor gathers for its lord (ADR 0051). */
export interface Barn {
    /** Houses around the village that bring theirs too. */
    around: number;
    /** Tonnes of one of them in a middling year. */
    tonnes: number;
    /** The share that stays at the manor. */
    kept: number;
}

/** A middling year, for which the tonnes of the houses around are given. */
export const MIDDLING = GRAINS.mittel;

/** What comes in and goes on. All of it follows the harvest. */
export function tithesIn({ around, tonnes, kept }: Barn, hectares: readonly number[], grains = MIDDLING) {
    const village = hectares.reduce((sum, field) => sum + harvestIn(field, grains).tithe, 0);
    const others = (around * tonnes * grains) / MIDDLING;
    return { village, others, given: (village + others) * (1 - kept) };
}
