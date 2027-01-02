import { isBox, isLine } from './thing.ts';

import type { Box, Position, Thing } from './thing.ts';

export type Polygon = Position[];

const ROUND = 10;
/** A tree takes up its trunk. The crown may hang over a way, a fence or a roof (step 19). */
const TRUNK = 0.5;

/** From the middle of a box or a farm out into the world. */
export function placer([x, y]: Position, degrees: number, mirror = false) {
    const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    return (u: number, v: number): Position => {
        const side = mirror ? -u : u;
        return [x + side * cos - v * sin, y + side * sin + v * cos];
    };
}

export function cornersOf({ at, angle, size: [length, width] }: Pick<Box, 'at' | 'angle' | 'size'>): Polygon {
    const place = placer(at, angle);
    const [u, v] = [length / 2, width / 2];
    return [place(-u, -v), place(u, -v), place(u, v), place(-u, v)];
}

function strip([ax, ay]: Position, [bx, by]: Position, width: number): Polygon {
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const [x, y] = [((by - ay) / length) * (width / 2), ((bx - ax) / length) * (width / 2)];
    return [
        [ax + x, ay - y],
        [bx + x, by - y],
        [bx - x, by + y],
        [ax - x, ay + y],
    ];
}

/** The ground a thing takes up, in pieces without inward corners. */
export function footprint(thing: Thing): Polygon[] {
    if (isLine(thing)) {
        return thing.line.slice(1).flatMap((end, index) => {
            const start = thing.line[index];
            return start === undefined ? [] : [strip(start, end, thing.width)];
        });
    }
    if (isBox(thing)) return [cornersOf(thing)];
    const { at, kind } = thing;
    const radius = kind === 'baum' || kind === 'obstbaum' ? TRUNK : thing.radius;
    const corner = (index: number): Position => {
        const turn = (index / ROUND) * 2 * Math.PI;
        return [at[0] + radius * Math.cos(turn), at[1] + radius * Math.sin(turn)];
    };
    return [Array.from({ length: ROUND }, (_, index) => corner(index))];
}

const span = (polygon: Polygon, x: number, y: number) => {
    const along = polygon.map(([px, py]) => px * x + py * y);
    return [Math.min(...along), Math.max(...along)] as const;
};

/** Whether two shapes share ground. Two that only touch do not. */
export function overlaps(a: Polygon, b: Polygon, slack = 0.05): boolean {
    for (const polygon of [a, b]) {
        for (const [index, [x, y]] of polygon.entries()) {
            const [nx, ny] = polygon[(index + 1) % polygon.length] ?? [x, y];
            const length = Math.hypot(nx - x, ny - y) || 1;
            const [ax, ay] = [(ny - y) / length, (x - nx) / length];
            const [first, second] = [span(a, ax, ay), span(b, ax, ay)];
            if (first[1] <= second[0] + slack || second[1] <= first[0] + slack) return false;
        }
    }
    return true;
}

export function distanceToLine([x, y]: Position, line: readonly Position[]): number {
    let nearest = Infinity;
    for (const [index, [bx, by]] of line.entries()) {
        const [ax, ay] = line[index - 1] ?? [bx, by];
        const square = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
        const along = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / square));
        nearest = Math.min(nearest, Math.hypot(x - ax - along * (bx - ax), y - ay - along * (by - ay)));
    }
    return nearest;
}
