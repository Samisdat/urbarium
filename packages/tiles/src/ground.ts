import { resolutionOf, smoothPath, TILE_SIZE, tileBounds, tilesIn } from '@urbarium/grid';

import { cottage, DEFS, hill, INK, place, satin, tree } from './embroidery/index.ts';
import { drawFields } from './fields.ts';
import { isNear, toLines, toPoints } from './geometry.ts';
import { boxOf, contourPieces, grow, touches, woodPieces } from './pieces.ts';
import { loneFarms } from './population.ts';
import { noise } from './random.ts';

import type { Dye } from './embroidery/index.ts';
import type { Use } from './evidence.ts';
import type { Terrain } from './heights.ts';
import type { LandUse } from './landuse.ts';
import type { Box, Piece, ToPixel } from './pieces.ts';
import type { Dataset } from '@urbarium/data';
import type { Bounds, Point } from '@urbarium/grid';

type GroundData = Pick<Dataset, 'places' | 'lines' | 'farms'>;

interface Frame {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

/** One drawing for a block of tiles. Units are tile pixels, two for every CSS pixel. */
export interface Ground {
    svg: string;
    size: { width: number; height: number };
    /** The covered area. Everything outside of it gets cut off, because areas do not have to end with a tile. */
    frame: Frame;
    /** Column and row of the first tile. */
    origin: { column: number; row: number };
}

interface Scene {
    level: number;
    /** What gets drawn, counted from the first tile of the level. Motifs start a little outside of it. */
    canvas: Box;
    /** Size of trees, hills and fields. They shrink like the motifs of the website. */
    unit: number;
    useAt: (point: Point) => Use | undefined;
    alongAt: (point: Point) => number;
    /** Width of the water in pixels, 0 when only the thread of the website shows it. */
    lines: { kind: string; points: Point[]; width: number }[];
    places: Point[];
    /** Farmsteads that have no entry of their own. */
    farms: Point[];
    /** The part of the drawing that is covered by data. */
    frame: Frame;
}

const UNITS: Record<number, number> = { 3: 0.55, 4: 0.8 };
const TREES: readonly [Dye, Dye, Dye][] = [
    ['weld', 'ochre', 'madder'],
    ['weld', 'madder', 'woad'],
    ['weld', 'cream', 'ochre'],
];
const HILLS: readonly Dye[][] = [
    ['weld', 'ochre', 'verdigris'],
    ['ochre', 'verdigris', 'weld'],
    ['verdigris', 'buff', 'weld'],
];

const pick = <T>(list: readonly T[], share: number): T => {
    const item = list[Math.floor(share * list.length)];
    if (item === undefined) throw new RangeError('empty list');
    return item;
};

/** Jittered points on a grid that is fixed to the ground, so a new place only changes its surroundings. */
function scatter({ level, canvas: { left, top, width, height } }: Scene, step: number, seed: number) {
    const points: (Point & { random: (index: number) => number })[] = [];
    for (let row = Math.floor(top / step); row * step < top + height; row++) {
        for (let column = Math.floor(left / step); column * step < left + width; column++) {
            const random = (index: number) => noise(column, row, seed * 1000 + level * 32 + index);
            points.push({
                x: (column + 0.15 + 0.7 * random(0)) * step,
                y: (row + 0.2 + 0.6 * random(1)) * step,
                random,
            });
        }
    }
    return points;
}

const isWooded = (point: Point, scene: Scene) => scene.useAt(point) === 'wood';
const isFramed = ({ x, y }: Point, { frame }: Scene, margin: number) =>
    x > frame.left + margin && x < frame.right - margin && y > frame.top + margin && y < frame.bottom - margin;
const linesOf = (scene: Scene) => scene.lines.map(({ points }) => points);

const MEADOW: Partial<Record<string, number>> = { fluss: 78, bach: 42 };

function drawMeadows({ lines, unit }: Scene): string {
    const banks = lines.flatMap(({ kind, points, width }) => {
        const meadow = MEADOW[kind];
        return meadow === undefined ? [] : [{ d: smoothPath(points), width: meadow * unit + width }];
    });
    const stroke = (color: string, extra: number, opacity: number) =>
        banks
            .map(
                ({ d, width }) =>
                    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width + extra}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`
            )
            .join('');
    return `<g opacity=".55">${stroke(INK, 5, 1)}</g>${stroke(satin('weld'), 0, 1)}`;
}

const FURLONG = { metres: 175, pixels: 96 };

function drawFurlongs(scene: Scene): string {
    const { unit, canvas, places, useAt, alongAt } = scene;
    const step = Math.max(FURLONG.metres / resolutionOf(scene.level), FURLONG.pixels * unit);
    return drawFields({ seeds: scatter(scene, step, 1), canvas, unit, places, useAt, alongAt });
}

/** One small house for every farmstead of the 1846 map, so the map shows how few there were. */
const drawFarms = ({ farms, unit }: Scene) =>
    farms
        .toSorted((a, b) => a.y - b.y)
        .map(({ x, y }) => place(cottage('cream', 'dotted'), x, y, 0.62 * unit))
        .join('');

/** Trees fill the woods, and a few hills stand where nothing else is. Both are ornament (ADR 0008). */
function drawTreesAndHills(scene: Scene): string {
    const lines = linesOf(scene);
    const { unit } = scene;
    const trees = scatter(scene, 98 * unit, 2)
        .filter(
            point =>
                isWooded({ x: point.x, y: point.y - 20 * unit }, scene) &&
                isFramed({ x: point.x, y: point.y - 50 * unit }, scene, 60 * unit) &&
                toPoints(point, scene.places) > 130 * unit &&
                toPoints(point, scene.farms) > 55 * unit &&
                toLines({ x: point.x, y: point.y - 35 * unit }, lines) > 42 * unit
        )
        .map(({ x, y, random }) => ({ y, svg: place(tree(...pick(TREES, random(2))), x, y, 0.9 * unit) }));
    const hills = scatter(scene, 300 * unit, 3)
        .filter(
            point =>
                scene.useAt(point) === 'pasture' &&
                scene.useAt({ x: point.x - 60 * unit, y: point.y - 20 * unit }) === 'pasture' &&
                scene.useAt({ x: point.x + 60 * unit, y: point.y - 20 * unit }) === 'pasture' &&
                isFramed(point, scene, 100 * unit) &&
                toPoints(point, scene.places) > 190 * unit &&
                toLines(point, lines) > 110 * unit
        )
        .map(({ x, y, random }) => ({ y, svg: place(hill(pick(HILLS, random(2))), x, y, 1.25 * unit) }));
    const orchards = scatter(scene, 40 * unit, 4)
        .filter(point => scene.useAt(point) === 'orchard' && isFramed(point, scene, 30 * unit))
        .map(({ x, y }) => ({ y, svg: place(tree('weld', 'ochre', 'buff'), x, y + 12 * unit, 0.36 * unit) }));
    return [...trees, ...orchards, ...hills]
        .sort((a, b) => a.y - b.y)
        .map(({ svg }) => svg)
        .join('');
}

/** Motifs that start this far outside of a block still reach into it. */
const MARGIN = 320;

export interface Drawing {
    /** Tiles from the first to the last one on each axis. */
    block: (columns: readonly [number, number], rows: readonly [number, number]) => Ground;
    columns: number;
    rows: number;
}

/**
 * Prepares one zoom level of an area. All positions count from its first tile, so blocks of any size fit together.
 */
export function drawLevel(
    level: number,
    area: Bounds,
    terrain: Terrain,
    data: GroundData,
    land: LandUse,
    /** Set when one block holds the whole area, so nothing has to be cut into pieces. */
    isWhole = false
): Drawing {
    const tiles = tilesIn(area, level);
    const [first] = tiles;
    const last = tiles.at(-1);
    if (first === undefined || last === undefined) throw new Error('the area is empty');

    const { west, north } = tileBounds(first);
    const resolution = resolutionOf(level);
    const toPixel: ToPixel = ([east, northing]) => ({
        x: (east - west) / resolution,
        y: (north - northing) / resolution,
    });
    const topLeft = toPixel([area.west, area.north]);
    const bottomRight = toPixel([area.east, area.south]);
    const cellAt = ({ x, y }: Point): number => {
        const column = Math.floor((west + x * resolution - land.west) / land.cell);
        const row = Math.floor((land.north - north + y * resolution) / land.cell);
        return column < 0 || column >= land.columns || row < 0 ? -1 : row * land.columns + column;
    };
    const contourLines = contourPieces(terrain, level, toPixel, isWhole);
    const woods = woodPieces(land, toPixel);
    const base: Omit<Scene, 'canvas'> = {
        level,
        unit: UNITS[level] ?? 1,
        useAt: point => land.uses[cellAt(point)],
        alongAt: point => land.along[cellAt(point)] ?? 0,
        lines: data.lines
            .filter(({ points }) => isNear(points, area))
            .map(({ kind, points, width = 0 }) => ({ kind, points: points.map(toPixel), width: width / resolution })),
        places: data.places.map(({ east, north: northing }) => toPixel([east, northing])),
        farms: loneFarms(data).map(toPixel),
        frame: { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y },
    };

    const block: Drawing['block'] = ([firstColumn, lastColumn], [firstRow, lastRow]) => {
        const box: Box = {
            left: firstColumn * TILE_SIZE,
            top: firstRow * TILE_SIZE,
            width: (lastColumn - firstColumn + 1) * TILE_SIZE,
            height: (lastRow - firstRow + 1) * TILE_SIZE,
        };
        const canvas = isWhole ? box : grow(box, MARGIN);
        const isHere = (points: readonly Point[]) => touches(boxOf(points), grow(canvas, MARGIN));
        const scene: Scene = {
            ...base,
            canvas,
            lines: base.lines.filter(({ points }) => isHere(points)),
            places: base.places.filter(place => isHere([place, { x: place.x + 1, y: place.y + 1 }])),
            farms: base.farms.filter(farm => isHere([farm, { x: farm.x + 1, y: farm.y + 1 }])),
        };
        const join = (pieces: readonly Piece[]) =>
            pieces
                .filter(piece => touches(grow(piece.box, 1), canvas))
                .map(({ svg }) => svg)
                .join('');
        const svg =
            `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}" viewBox="${box.left} ${box.top} ${box.width} ${box.height}">` +
            `<defs>${DEFS}</defs>` +
            join(woods) +
            drawMeadows(scene) +
            join(contourLines) +
            drawFurlongs(scene) +
            drawFarms(scene) +
            drawTreesAndHills(scene) +
            '</svg>';
        return {
            svg,
            size: { width: box.width, height: box.height },
            frame: {
                left: Math.round(topLeft.x) - box.left,
                top: Math.round(topLeft.y) - box.top,
                right: Math.round(bottomRight.x) - box.left,
                bottom: Math.round(bottomRight.y) - box.top,
            },
            origin: { column: first.column + firstColumn, row: first.row + firstRow },
        };
    };
    return { block, columns: last.column - first.column + 1, rows: last.row - first.row + 1 };
}

/** A small area in one piece. */
export function drawGround(level: number, area: Bounds, terrain: Terrain, data: GroundData, land: LandUse): Ground {
    const { block, columns, rows } = drawLevel(level, area, terrain, data, land, true);
    return block([0, columns - 1], [0, rows - 1]);
}
