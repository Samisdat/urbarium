import { footprint, overlaps } from './shape.ts';
import { GROUNDS } from './thing.ts';

import type { Polygon } from './shape.ts';
import type { Thing, ThingKind } from './thing.ts';

interface Exception {
    one: readonly ThingKind[];
    other: readonly ThingKind[];
    reason: string;
}

const WAYS: readonly ThingKind[] = ['weg', 'zugang'];
const WATERS: readonly ThingKind[] = ['bach', 'fluss', 'graben', 'muehlgraben'];

/**
 * Only one thing lies on a piece of ground. That holds for every kind, also for those that come later. What is allowed all
 * the same stands here with its reason (step 19).
 */
const EXCEPTIONS: readonly Exception[] = [
    { one: ['bruecke', 'furt'], other: [...WAYS, ...WATERS], reason: 'Dort treffen sich Weg und Wasser.' },
    { one: WAYS, other: WAYS, reason: 'Wege münden ineinander.' },
    { one: WATERS, other: WATERS, reason: 'Bäche münden ineinander und speisen den Graben.' },
    { one: ['muehlrad'], other: WATERS, reason: 'Das Rad steht im Wasser.' },
    { one: ['wehr'], other: WATERS, reason: 'Das Wehr staut den Bach.' },
    { one: ['zaun'], other: ['zaun'], reason: 'Zäune stoßen an den Ecken zusammen.' },
    { one: ['mauer'], other: ['mauer'], reason: 'Die Mauer ist aus geraden Stücken gezeichnet.' },
    { one: ['langhaus'], other: ['turm', 'apsis'], reason: 'Teile einer Kirche sind zusammengebaut.' },
    { one: ['apsis'], other: ['apsis'], reason: 'Teile einer Kirche sind zusammengebaut.' },
];

const isGround = ({ kind }: Thing) => (GROUNDS as readonly ThingKind[]).includes(kind);

const isAllowed = (a: Thing, b: Thing) =>
    EXCEPTIONS.some(
        ({ one, other }) =>
            (one.includes(a.kind) && other.includes(b.kind)) || (one.includes(b.kind) && other.includes(a.kind))
    );

interface Laid {
    thing: Thing;
    pieces: Polygon[];
}
const lay = (thing: Thing): Laid => ({ thing, pieces: footprint(thing) });

/** A way across water needs a ford or a bridge at that spot. */
const isCrossed = (piece: Polygon, other: Polygon, crossings: readonly Laid[]) =>
    crossings.some(({ pieces }) => pieces.some(crossing => overlaps(crossing, piece) && overlaps(crossing, other)));

const isCrossing = (a: Thing, b: Thing) =>
    (WAYS.includes(a.kind) && WATERS.includes(b.kind)) || (WAYS.includes(b.kind) && WATERS.includes(a.kind));

function collides(a: Laid, b: Laid, crossings: readonly Laid[]): boolean {
    if (isGround(a.thing) || isGround(b.thing) || isAllowed(a.thing, b.thing)) return false;
    return a.pieces.some(piece =>
        b.pieces.some(
            other => overlaps(piece, other) && !(isCrossing(a.thing, b.thing) && isCrossed(piece, other, crossings))
        )
    );
}

const crossingsOf = (laid: readonly Laid[]) =>
    laid.filter(({ thing }) => thing.kind === 'furt' || thing.kind === 'bruecke');

/** Everything that lies on something else without permission. */
export function collisions(things: readonly Thing[]): [Thing, Thing][] {
    const laid = things.map(lay);
    const crossings = crossingsOf(laid);
    return laid.flatMap((a, index) =>
        laid
            .slice(index + 1)
            .filter(b => collides(a, b, crossings))
            .map((b): [Thing, Thing] => [a.thing, b.thing])
    );
}

/** Asks whether there is room for one more thing. */
export function roomAmong(things: readonly Thing[]) {
    const laid = things.map(lay);
    return {
        fits: (thing: Thing) => !laid.some(other => collides(lay(thing), other, crossingsOf(laid))),
        add: (thing: Thing) => laid.push(lay(thing)),
    };
}
