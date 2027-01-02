import { isBox, isLine, isRound } from '@urbarium/scene';

import { drawBeast, drawBird } from './animals.ts';
import {
    drawBarrier,
    drawBeds,
    drawBridge,
    drawCart,
    drawQuarry,
    drawWeir,
    drawWheel,
    drawWood,
    ROUND,
} from './fittings.ts';
import { drawHouse } from './house.ts';
import { Pen } from './pen.ts';

import type { Batch } from './bag.ts';
import type { Shape } from './house.ts';
import type { Height } from './pen.ts';
import type { Box, Position, Round, Scene, ThingKind } from '@urbarium/scene';

type Doors = Parameters<typeof drawHouse>[2];
/** Where the doors are, along a wall and on which side of it. */
const DOORS: Partial<Record<ThingKind, Doors>> = {
    wohnstallhaus: [
        [1.5, -1, 2.2],
        [-3.6, -1, 1],
    ],
    pfarrhaus: [[1, -1, 1.1]],
    herrenhaus: [
        [-2, -1, 2.4],
        [5, -1, 1.1],
    ],
    scheune: [[0, 1, 2.6]],
    stall: [[0, 1, 2]],
    speicher: [[0, -1, 0.9]],
    turm: [],
    steinspeicher: [],
    schuppen: [],
    muehle: [[-1, 1, 1.1]],
    schmiede: [[0.4, -1, 3]],
};
const BEASTS = new Set<ThingKind>(['rind', 'pferd', 'schwein', 'ferkel', 'schaf']);

const shapeOf = ({ size, height = 2, ridge = height, hip = 0, wall = 'lehm', roof }: Box): Shape => ({
    size,
    eave: height,
    ridge,
    hip,
    wall,
    roof,
});

/** Two low aisles beside a high middle, like Clemen describes the old nave. */
function drawNave(pen: Pen, box: Box) {
    const shape = shapeOf(box);
    drawHouse(pen, { ...shape, eave: 3.8, ridge: 6.9 }, []);
    drawHouse(pen, { ...shape, size: [box.size[0], box.size[1] * 0.46] }, []);
}

function drawBox(pen: Pen, box: Box) {
    const { kind, size, height = 1 } = box;
    const doors = DOORS[kind];
    if (kind === 'langhaus') drawNave(pen, box);
    else if (doors !== undefined) drawHouse(pen, shapeOf(box), doors);
    else if (BEASTS.has(kind)) drawBeast(pen, kind, size[0], height);
    else if (kind === 'karren') drawCart(pen, ...size);
    else if (kind === 'holzstapel') drawWood(pen, ...size, height);
    else if (kind === 'garten') drawBeds(pen, ...size);
    else if (kind === 'bruecke') drawBridge(pen, ...size);
    else if (kind === 'wehr') drawWeir(pen, ...size, height);
    else if (kind === 'muehlrad') drawWheel(pen, ...size);
    else if (kind === 'steinbruch') drawQuarry(pen, ...size);
}

function drawRound(pen: Pen, { kind, radius, height = 1 }: Round) {
    if (kind in ROUND) ROUND[kind as keyof typeof ROUND](pen, radius, height);
    else if (kind === 'huhn' || kind === 'gans') drawBird(pen, kind, height);
    else if (kind === 'apsis') {
        const size = 2 * radius;
        for (let index = 0; index < 5; index++) {
            const turn = (index * Math.PI) / 5;
            pen.box({
                u: 0,
                v: 0,
                turn,
                lift: -2,
                size: [size * 0.97, size * 0.33, height + 2],
                colour: [168, 160, 144],
            });
        }
        pen.ball({ u: 0, v: 0, lift: height, size: [size * 1.05, size * 1.05, 3.6], colour: [112, 112, 116] });
    }
}

/** Turns the list of things into boxes, balls and roofs. Trees come from the aerial view and are not in it. */
export function build(scene: Scene, batch: Batch, height: Height, toPage: (position: Position) => Position) {
    for (const { id, things } of scene.parts) {
        for (const thing of things) {
            const name = `${id}/${thing.id}`;
            if (isLine(thing)) {
                if (thing.kind !== 'zaun' && thing.kind !== 'mauer') continue;
                const line = { ...thing, line: thing.line.map(toPage) };
                drawBarrier((at, turn) => new Pen(batch, height, `${name}/${at.join()}`, at, turn), line);
                continue;
            }
            const pen = new Pen(batch, height, name, toPage(thing.at), ((thing.angle ?? 0) * Math.PI) / 180);
            if (thing.kind === 'grab') pen.ball({ u: 0, v: 0, size: [1.9, 0.84, 0.5], colour: [118, 124, 72] });
            else if (isBox(thing)) drawBox(pen, thing);
            else if (isRound(thing)) drawRound(pen, thing);
        }
    }
}
