import { areaOf, turner } from '@urbarium/scene';
import clipping from 'polygon-clipping';

import { without } from '../furlongs/ground.ts';
import { calm } from '../furlongs/outline.ts';
import { open, tidy } from '../furlongs/split.ts';
import { noise } from '../random.ts';

import type { Point } from '@urbarium/grid';
import type { Position } from '@urbarium/scene';

type Ring = Position[];

export interface Claim extends Point {
    /** Hectares that the farm needs. */
    hectares: number;
    /** Hectares of one close. Somebody with two strips a day does not hedge in three hectares. */
    close: number;
}

/** Metres from the house that a farm looks for land. */
const REACH = 900;
/** Metres across. A narrower scrap between a way and a wood stays grass. */
const NARROW = 36;
/** What a close on its own costs, in metres to walk, compared with one beside land of the same farm. */
const ALONE = 260;
/** The same for a close on the neighbour's side of the boundary. */
const FOREIGN = 120;
/** Hectares. Whoever needs less than this is served first. */
const SMALL = 5;
/** Metres between two closes that lie side by side, with a hedge or a path between them. */
const SIDE = 14;
/** A side this close to north or east is the edge of the sheet, where a smoothed corner bends it a little. */
const SQUARE = 0.03;

const clip = (ring: Ring, other: Ring): Ring[] =>
    clipping
        .intersection([ring.map(tidy)], [other.map(tidy)])
        .flatMap(([outer]) => (outer === undefined ? [] : [open(outer)]));

const middleOf = (ring: Ring): Position => {
    const sum = ring.reduce(([a, b], [x, y]) => [a + x, b + y] as const, [0, 0] as const);
    return [sum[0] / ring.length, sum[1] / ring.length];
};

/**
 * The land on a farm's side of the boundary with every neighbour. Who needs more land gets the boundary further away from
 * the house. Between two neighbours it is a straight line, so their fields meet along one hedge.
 */
export function sideOf(own: number, claims: readonly Claim[]): Ring[] {
    const home = claims[own];
    if (home === undefined) return [];
    const weight = ({ hectares }: Claim) => (hectares * 10_000 * 1.3) / Math.PI;
    let cell: Ring[] = [
        [
            [home.x - REACH, home.y - REACH],
            [home.x + REACH, home.y - REACH],
            [home.x + REACH, home.y + REACH],
            [home.x - REACH, home.y + REACH],
        ],
    ];
    for (const [index, other] of claims.entries()) {
        const far = Math.hypot(other.x - home.x, other.y - home.y);
        if (index === own || far < 1 || far > 2 * REACH) continue;
        const at = (far ** 2 + weight(home) - weight(other)) / (2 * far);
        const [x, y] = [(other.x - home.x) / far, (other.y - home.y) / far];
        const spot = (along: number, across: number): Position => [
            home.x + x * along - y * across,
            home.y + y * along + x * across,
        ];
        const half = [spot(at, -4000), spot(at, 4000), spot(at - 8000, 4000), spot(at - 8000, -4000)];
        cell = cell.flatMap(ring => clip(ring, half));
    }
    return cell;
}

/** Direction of the contour line in degrees. */
export type Contour = (ring: Ring) => number;

/**
 * Direction of the longest side in degrees. That is mostly a way, a brook or the boundary with a neighbour. The edge of the
 * sheet runs exactly north or east and nobody in 1303 knew about it, so there the slope decides.
 */
function longestSide(ring: Ring, contour: Contour): number {
    let best = { length: 0, angle: contour(ring) };
    for (const [index, [x, y]] of ring.entries()) {
        const [nx, ny] = ring[(index + 1) % ring.length] ?? [x, y];
        const length = Math.hypot(nx - x, ny - y);
        const isSheet = Math.min(Math.abs(nx - x), Math.abs(ny - y)) < length * SQUARE;
        if (length > Math.max(50, best.length) && !isSheet)
            best = { length, angle: (Math.atan2(ny - y, nx - x) * 180) / Math.PI };
    }
    return best.angle;
}

/**
 * Cuts land into closes. Every cut runs along the longest side or square to it, and each half looks for its own longest
 * side again. So hedges follow what was there before, as they do where land was cleared bit by bit.
 */
export function cutUp(ring: Ring, hectares: number, seed: number, contour: Contour): Ring[] {
    if (areaOf(ring) < hectares * 10_000 * 1.45) return [ring];
    const angle = longestSide(ring, contour);
    const turned = ring.map(turner(angle));
    const [us, vs] = [turned.map(([u]) => u), turned.map(([, v]) => v)];
    const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
    // Nobody measured out exact halves.
    const share = 0.42 + 0.16 * noise(Math.round(ring[0]?.[0] ?? 0), Math.round(ring[0]?.[1] ?? 0), seed);
    const isLong = u1 - u0 > v1 - v0;
    const [u, v] = [u0 + (u1 - u0) * share, v0 + (v1 - v0) * share];
    const back = turner(-angle);
    const box = (a0: number, a1: number, b0: number, b1: number): Ring => [
        back([a0, b0]),
        back([a1, b0]),
        back([a1, b1]),
        back([a0, b1]),
    ];
    const halves = isLong
        ? [box(u0 - 1, u, v0 - 1, v1 + 1), box(u, u1 + 1, v0 - 1, v1 + 1)]
        : [box(u0 - 1, u1 + 1, v0 - 1, v), box(u0 - 1, u1 + 1, v, v1 + 1)];
    return halves.flatMap(half => clip(ring, half)).flatMap(piece => cutUp(piece, hectares, seed + 1, contour));
}

/** Twice the area by the length of the edge: the width of something long, and half of it for a square. */
function widthOf(ring: Ring): number {
    const edge = ring.reduce((sum, [x, y], index) => {
        const [nx, ny] = ring[(index + 1) % ring.length] ?? [x, y];
        return sum + Math.hypot(nx - x, ny - y);
    }, 0);
    return (2 * areaOf(ring)) / edge;
}

export interface Close {
    ring: Ring;
    /** On whose side of the boundaries it lies, as an index into the claims. */
    side: number;
}

/** All land that could become a field, cut into closes along ways, brooks, woods and boundaries. */
export function closesOf(
    ground: readonly Ring[],
    taken: readonly Ring[],
    claims: readonly Claim[],
    contour: Contour
): Close[] {
    const boxes = taken.map(ring => ({ ring, xs: ring.map(([x]) => x), ys: ring.map(([, y]) => y) }));
    const near = (piece: Ring) => {
        const [xs, ys] = [piece.map(([x]) => x), piece.map(([, y]) => y)];
        const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        return boxes
            .filter(
                box =>
                    Math.max(...box.xs) > west &&
                    Math.min(...box.xs) < east &&
                    Math.max(...box.ys) > south &&
                    Math.min(...box.ys) < north
            )
            .map(({ ring }) => ring);
    };
    return claims.flatMap((claim, side) =>
        sideOf(side, claims)
            .flatMap(cell => ground.flatMap(ring => clip(ring, cell)))
            .flatMap(piece => without(piece, near(piece)))
            .map(piece => calm(piece, 3))
            .filter(piece => piece.length > 2)
            .flatMap(piece => cutUp(piece, claim.close, side, contour))
            .filter(ring => widthOf(ring) > NARROW && areaOf(ring) > 4000)
            .map(ring => ({ ring, side }))
    );
}

const gapBetween = (a: Ring, b: Ring): number => {
    const toEdge = ([x, y]: Position, ring: Ring) =>
        Math.min(
            ...ring.map(([ax, ay], index) => {
                const [bx, by] = ring[(index + 1) % ring.length] ?? [ax, ay];
                const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1);
                const share = Math.min(1, Math.max(0, along));
                return Math.hypot(ax + share * (bx - ax) - x, ay + share * (by - ay) - y);
            })
        );
    return Math.min(...a.map(corner => toEdge(corner, b)), ...b.map(corner => toEdge(corner, a)));
};

/**
 * Shares out the closes. Cottagers come first, then whoever is furthest behind takes the next one: near the house, beside own land, and on the own
 * side of the boundary if possible. `yieldOf` says how many hectares of a close can be ploughed.
 */
export function share(
    closes: readonly Close[],
    claims: readonly Claim[],
    yieldOf: (close: Close) => number
): Close[][] {
    const free = new Map(closes.map(close => [close, yieldOf(close)] as const).filter(([, hectares]) => hectares > 0));
    const farms = claims.map((claim, side) => ({ claim, side, own: [] as Close[], hectares: 0, isDone: false }));
    const costOf = ({ claim, side, own }: (typeof farms)[number], close: Close, hectares: number, open: number) => {
        const [x, y] = middleOf(close.ring);
        const away = Math.hypot(x - claim.x, y - claim.y);
        const isBeside = own.length === 0 || own.some(({ ring }) => gapBetween(ring, close.ring) < SIDE);
        const tooMuch = Math.max(0, hectares - open) / claim.close;
        return away + (isBeside ? 0 : ALONE) + (close.side === side ? 0 : FOREIGN) + 400 * tooMuch;
    };
    // A cottager's two hectares lie behind the house, a large farm can go a little further.
    const isSmall = ({ claim }: (typeof farms)[number]) => claim.hectares < SMALL;
    for (;;) {
        const [next] = farms
            .filter(({ isDone }) => !isDone)
            .toSorted(
                (a, b) =>
                    Number(isSmall(b)) - Number(isSmall(a)) ||
                    a.hectares / a.claim.hectares - b.hectares / b.claim.hectares ||
                    a.side - b.side
            );
        if (next === undefined) return farms.map(({ own }) => own);
        const open = next.claim.hectares - next.hectares;
        let best: { cost: number; close: Close; hectares: number } | undefined;
        for (const [close, hectares] of free) {
            const cost = costOf(next, close, hectares, open);
            if (best === undefined || cost < best.cost) best = { cost, close, hectares };
        }
        if (best === undefined) {
            next.isDone = true;
            continue;
        }
        free.delete(best.close);
        next.own.push(best.close);
        next.hectares += best.hectares;
        next.isDone = next.hectares >= next.claim.hectares * 0.95;
    }
}
