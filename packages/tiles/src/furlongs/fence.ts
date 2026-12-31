import { inside } from '../geometry.ts';

import type { Bounds } from '@urbarium/grid';
import type { Furlong, Line, Position } from '@urbarium/scene';

const STEP = 8;
/** Metres beyond the edge at which the other side is asked. */
const BEYOND = 5;
/** Metres around the end of a way without a fence, wide enough for a cart. */
const GATE = 5;

const isIn = ([x, y]: Position, { corners }: Furlong) =>
    inside(
        { x, y },
        corners.map(([east, north]) => ({ x: east, y: north }))
    );

/** The spots on both sides of a piece of edge. */
function sidesOf([ax, ay]: Position, [bx, by]: Position): Position[] {
    const [x, y, length] = [(ax + bx) / 2, (ay + by) / 2, Math.hypot(bx - ax, by - ay) || 1];
    const [dx, dy] = [((by - ay) / length) * BEYOND, ((bx - ax) / length) * BEYOND];
    return [
        [x + dx, y - dy],
        [x - dx, y + dy],
    ];
}

/** A line in short steps. */
function stepsOf([ax, ay]: Position, [bx, by]: Position): Position[] {
    const count = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / STEP));
    const at = (from: number, to: number, step: number) => Math.round((from + ((to - from) * step) / count) * 10) / 10;
    return Array.from({ length: count + 1 }, (_, step): Position => [at(ax, bx, step), at(ay, by, step)]);
}

/**
 * Standing corn needs a fence against the cattle, also towards the fallow next to it. Between two bundles of the same
 * field there is none (step 18).
 */
export function fencesOf(furlongs: readonly Furlong[], ways: readonly Line[], bounds: Bounds): Line[] {
    const ends = ways.flatMap(({ line }) => [line[0], line.at(-1)]).filter(end => end !== undefined);
    const needsFence = (from: Position, to: Position) => {
        const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        return (
            x > bounds.west &&
            x < bounds.east &&
            y > bounds.south &&
            y < bounds.north &&
            ends.every(([east, north]) => Math.hypot(east - x, north - y) > GATE) &&
            sidesOf(from, to).some(side => !furlongs.some(furlong => isIn(side, furlong)))
        );
    };
    const pieces: [Position, Position][] = [];
    for (const { corners } of furlongs) {
        for (const [index, corner] of corners.entries()) {
            const steps = stepsOf(corner, corners[(index + 1) % corners.length] ?? corner);
            let isRunning = false;
            for (const [step, to] of steps.slice(1).entries()) {
                const from = steps[step] ?? to;
                const last = pieces.at(-1);
                const isFenced = needsFence(from, to);
                if (isFenced && isRunning && last !== undefined) last[1] = to;
                else if (isFenced) pieces.push([from, to]);
                isRunning = isFenced;
            }
        }
    }
    return pieces.map((line, index) => ({
        id: `zaun-${index + 1}`,
        kind: 'zaun',
        origin: 'ergaenzt',
        season: { from: '1. April', until: '8. September' },
        height: 1.1,
        line,
        width: 0.3,
    }));
}
