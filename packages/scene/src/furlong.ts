import { z } from 'zod';

import { id, point } from './basics.ts';

import type { Position } from './basics.ts';

/** The three fields of a village. Each one bears something else, and they swap every year (step 18). */
const FIELDS = ['winterfeld', 'sommerfeld', 'brache'] as const;
export type Field = (typeof FIELDS)[number];

/** Ground that somebody set aside by hand for the shared fields of a village. */
export const zoneSchema = z.strictObject({
    id,
    field: z.enum(FIELDS),
    corners: z.array(point).min(3),
    reason: z.string().min(1),
});

/** A bundle of strips ploughed in the same direction. */
export const furlongSchema = z.strictObject({
    id,
    field: z.enum(FIELDS),
    corners: z.array(point).min(3),
    /** Direction of the furrows, against the clock from the east in degrees. */
    angle: z.number(),
    strips: z.number().int().positive(),
    /** Whose strips these are, from the right of the furrow to the left. Missing on the land of a single farm. */
    owners: z.array(id).optional(),
});
export type Furlong = z.infer<typeof furlongSchema>;

/** Along the furrows and across them. */
export function turner(degrees: number) {
    const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    return ([x, y]: Position): Position => [x * cos + y * sin, y * cos - x * sin];
}

/** Square metres. */
export const areaOf = (corners: readonly Position[]): number =>
    Math.abs(
        corners.reduce((sum, [x, y], index) => {
            const [nx, ny] = corners[(index + 1) % corners.length] ?? [x, y];
            return sum + x * ny - nx * y;
        }, 0) / 2
    );

/** Metres between two boundaries of strips, and where the first strip begins. */
export function stripsOf({ corners, angle, strips }: Pick<Furlong, 'corners' | 'angle' | 'strips'>) {
    const across = corners.map(turner(angle)).map(([, v]) => v);
    const from = Math.min(...across);
    return { from, width: (Math.max(...across) - from) / strips };
}

/** How long the furrow is at `v` across the bundle, and where it starts and ends. */
export function furrowAt(
    { corners, angle }: Pick<Furlong, 'corners' | 'angle'>,
    v: number
): [number, number] | undefined {
    const turned = corners.map(turner(angle));
    const cuts = turned.flatMap(([au, av], index) => {
        const [bu, bv] = turned[(index + 1) % turned.length] ?? [au, av];
        return av > v === bv > v ? [] : [au + ((v - av) / (bv - av)) * (bu - au)];
    });
    return cuts.length < 2 ? undefined : [Math.min(...cuts), Math.max(...cuts)];
}

/** Square metres of one strip. */
export function stripArea(bundle: Pick<Furlong, 'corners' | 'angle' | 'strips'>, index: number): number {
    const { from, width } = stripsOf(bundle);
    const furrow = furrowAt(bundle, from + (index + 0.5) * width);
    return furrow === undefined ? 0 : (furrow[1] - furrow[0]) * width;
}
