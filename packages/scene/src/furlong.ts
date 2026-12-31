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

/**
 * What a strip looks like on the day of the scene: rye is cut and partly still stands in sheaves, oats are ripe, and the
 * fallow is green with weeds until the plough comes again.
 */
const STATES = ['stoppeln', 'garben', 'reif', 'unkraut', 'gepfluegt'] as const;
export type StripState = (typeof STATES)[number];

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
    /** One for each strip, in the same order. */
    states: z.array(z.enum(STATES)),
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

/** The part of the bundle that lies in one strip. */
export function stripCorners(bundle: Pick<Furlong, 'corners' | 'angle' | 'strips'>, index: number): Position[] {
    const { from, width } = stripsOf(bundle);
    const back = turner(-bundle.angle);
    const keep = (ring: Position[], limit: number, side: 1 | -1) =>
        ring.flatMap(([bu, bv], corner) => {
            const [au, av] = ring.at(corner - 1) ?? [bu, bv];
            const [wasIn, isIn] = [(av - limit) * side >= 0, (bv - limit) * side >= 0];
            const cut: Position = [au + ((limit - av) / (bv - av || 1)) * (bu - au), limit];
            return [...(wasIn === isIn ? [] : [cut]), ...(isIn ? [[bu, bv] satisfies Position] : [])];
        });
    const turned = bundle.corners.map(turner(bundle.angle));
    return keep(keep(turned, from + index * width, 1), from + (index + 1) * width, -1).map(back);
}

/** Whether a spot lies in a ring. */
export const isInside = ([x, y]: Position, corners: readonly Position[]) =>
    corners.reduce((isIn, [bx, by], index) => {
        const [ax, ay] = corners.at(index - 1) ?? [bx, by];
        return ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax) ? !isIn : isIn;
    }, false);

export interface Strip {
    furlong: Furlong;
    index: number;
}

/** The strip that somebody points at. */
export function stripAt(furlongs: readonly Furlong[], spot: Position): Strip | undefined {
    const furlong = furlongs.find(({ corners }) => isInside(spot, corners));
    if (furlong === undefined) return undefined;
    const { from, width } = stripsOf(furlong);
    const [, v] = turner(furlong.angle)(spot);
    return { furlong, index: Math.min(furlong.strips - 1, Math.max(0, Math.floor((v - from) / width))) };
}
