import { z } from 'zod';

import { id, point } from './basics.ts';
import { isInside } from './furlong.ts';

import type { Position } from './basics.ts';

/**
 * Land between the fields, from the estimate of land use (ADR 0015). Whatever is no field and no ground is pasture. A
 * coppice consists of plots, one for every year of its rotation.
 */
export const groundSchema = z.strictObject({
    id,
    use: z.enum(['niederwald', 'hochwald', 'wiese']),
    /** The outline and the holes in it. */
    rings: z.array(z.array(point).min(3)).min(1),
    /** Winters since a plot of a coppice was cut. Zero is the last winter before the day of the scene. */
    age: z.number().int().min(0).optional(),
});
export type Ground = z.infer<typeof groundSchema>;

/** The wood or meadow that somebody points at. */
export const groundAt = (grounds: readonly Ground[], spot: Position): Ground | undefined =>
    grounds.find(({ rings }) => rings.filter(ring => isInside(spot, ring)).length % 2 === 1);
