import { cornersOf, distanceToLine } from './shape.ts';
import { GROUNDS, isBox, isLine } from './thing.ts';

import type { Part, Position, Thing, ThingKind } from './thing.ts';

export interface Hit {
    part: Part;
    thing: Thing;
}

/** Metres from a spot to the edge of a thing, zero or less inside. Unlike in the rules a tree counts with its crown. */
function distanceTo(spot: Position, thing: Thing): number {
    if (isLine(thing)) return distanceToLine(spot, thing.line) - thing.width / 2;
    if (!isBox(thing)) return Math.hypot(spot[0] - thing.at[0], spot[1] - thing.at[1]) - thing.radius;
    const [a = thing.at, b = a, , d = a] = cornersOf(thing);
    const along = (from: Position, to: Position, half: number) => {
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
        const [x, y] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
        return Math.abs((spot[0] - thing.at[0]) * x + (spot[1] - thing.at[1]) * y) - half;
    };
    return Math.max(along(a, b, thing.size[0] / 2), along(a, d, thing.size[1] / 2));
}

const isGround = ({ kind }: Thing) => (GROUNDS as readonly ThingKind[]).includes(kind);

const sizeOf = (thing: Thing) => {
    if (isLine(thing)) return thing.width * 20;
    return isBox(thing) ? thing.size[0] * thing.size[1] : 4 * thing.radius ** 2;
};

/**
 * What somebody means who points at a spot: the smallest thing under it, otherwise the nearest within `reach` metres, and
 * open ground only if nothing else is there.
 */
export function thingAt(parts: readonly Part[], spot: Position, reach: number): Hit | undefined {
    const near = parts.flatMap(part =>
        part.things.map(thing => ({ part, thing, away: distanceTo(spot, thing) })).filter(({ away }) => away <= reach)
    );
    const things = near.filter(({ thing }) => !isGround(thing));
    const under = things.filter(({ away }) => away <= 0).toSorted((a, b) => sizeOf(a.thing) - sizeOf(b.thing));
    const beside = things.toSorted((a, b) => a.away - b.away);
    const found = under[0] ?? beside[0] ?? near.find(({ away }) => away <= 0);
    return found && { part: found.part, thing: found.thing };
}

/** The farm in whose fence a spot lies. */
export function yardAt(parts: readonly Part[], [x, y]: Position): Part | undefined {
    return parts.find(({ kind, things }) => {
        if (kind === 'umgebung' || kind === 'herde') return false;
        const spots = things.flatMap(thing => {
            if (!isLine(thing)) return [thing.at];
            return thing.kind === 'zaun' || thing.kind === 'mauer' ? thing.line : [];
        });
        const [xs, ys] = [spots.map(spot => spot[0]), spots.map(spot => spot[1])];
        return x > Math.min(...xs) && x < Math.max(...xs) && y > Math.min(...ys) && y < Math.max(...ys);
    });
}

/** Metres that houses rise above the ground at a spot, so a tap on a roof finds the house below it. */
export function roofsOf(parts: readonly Part[]): (spot: Position) => number {
    const houses = parts.flatMap(({ things }) =>
        things.flatMap(thing =>
            isBox(thing) && thing.ridge !== undefined
                ? [{ thing, reach: Math.hypot(...thing.size) / 2, height: (thing.ridge + (thing.height ?? 0)) / 2 }]
                : []
        )
    );
    return spot => {
        const over = houses.filter(
            ({ thing: { at }, reach }) => Math.abs(spot[0] - at[0]) < reach && Math.abs(spot[1] - at[1]) < reach
        );
        return Math.max(0, ...over.filter(({ thing }) => distanceTo(spot, thing) <= 0).map(({ height }) => height));
    };
}
