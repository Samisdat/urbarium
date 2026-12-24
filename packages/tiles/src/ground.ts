import { closedPath, COVERAGE, resolutionOf, smoothPath, TILE_SIZE, tileBounds, tilesIn } from '@urbarium/grid';
import { blur2 } from 'd3-array';
import { contours } from 'd3-contour';

import { cottage, DEFS, hill, INK, place, satin, tree } from './embroidery/index.ts';
import { drawFields } from './fields.ts';
import { toLines, toPoints } from './geometry.ts';
import { loneFarms } from './population.ts';
import { noise } from './random.ts';

import type { Dye } from './embroidery/index.ts';
import type { Use } from './evidence.ts';
import type { Terrain } from './heights.ts';
import type { LandUse } from './landuse.ts';
import type { Dataset } from '@urbarium/data';
import type { Point } from '@urbarium/grid';

type GroundData = Pick<Dataset, 'places' | 'lines' | 'farms'>;

/** One drawing per zoom level, large enough for all its tiles. Units are tile pixels, two for every CSS pixel. */
export interface Ground {
    svg: string;
    size: { width: number; height: number };
    /** Everything right of it lies outside COVERAGE and gets cut off. The other sides end with a tile. */
    right: number;
    /** Column and row of the first tile. */
    origin: { column: number; row: number };
}

interface Scene {
    level: number;
    /** Size of trees, hills and fields. They shrink like the motifs of the website. */
    unit: number;
    width: number;
    height: number;
    useAt: (point: Point) => Use | undefined;
    alongAt: (point: Point) => number;
    lines: { kind: string; points: Point[] }[];
    places: Point[];
    /** Farmsteads that have no entry of their own. */
    farms: Point[];
    /** The part of the drawing that is covered by data. */
    frame: { left: number; top: number; right: number; bottom: number };
}

/** Metres between two contour lines, and which of them are stitched stronger. */
const CONTOURS: Record<number, { step: number; strong: number }> = {
    3: { step: 20, strong: 40 },
    4: { step: 10, strong: 40 },
    5: { step: 5, strong: 20 },
    6: { step: 5, strong: 20 },
};
const UNITS: Record<number, number> = { 3: 0.55, 4: 0.8 };
const SHORTEST_CONTOUR = 170;
const CONTOUR_BEND = 26;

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
function scatter({ level, width, height }: Scene, step: number, seed: number) {
    const points: (Point & { random: (index: number) => number })[] = [];
    for (let row = 0; row * step < height; row++) {
        for (let column = 0; column * step < width; column++) {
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
/** Lines further away than this do not reach the drawing, not even with their meadows. */
const NEAR = 2000;
const isNear = ([east, north]: readonly [number, number]) =>
    east > COVERAGE.west - NEAR &&
    east < COVERAGE.east + NEAR &&
    north > COVERAGE.south - NEAR &&
    north < COVERAGE.north + NEAR;

const linesOf = (scene: Scene) => scene.lines.map(({ points }) => points);

/** Drops points that are closer than `distance` to the one before. */
function spaced(points: readonly Point[], distance: number): Point[] {
    const kept: Point[] = [];
    for (const point of points) {
        const last = kept.at(-1);
        if (last === undefined || Math.hypot(point.x - last.x, point.y - last.y) > distance) kept.push(point);
    }
    return kept;
}

function drawContours(terrain: Terrain, scene: Scene, toPixel: (position: [number, number]) => Point): string {
    const interval = CONTOURS[scene.level];
    if (interval === undefined) return '';
    const { step, strong } = interval;
    const softened = { data: [...terrain.heights], width: terrain.width, height: terrain.height };
    blur2(softened, 1.5 + resolutionOf(scene.level) / 2);
    const steps = Array.from({ length: Math.ceil(300 / step) }, (_, index) => index * step);

    return contours()
        .size([terrain.width, terrain.height])
        .thresholds(steps)(softened.data)
        .flatMap(({ value, coordinates }) =>
            coordinates.flat().map(ring => {
                const points = ring.map(([column = 0, row = 0]) => toPixel(terrain.positionOf(column, row)));
                const bend = spaced(points, CONTOUR_BEND);
                if (bend.length * CONTOUR_BEND < SHORTEST_CONTOUR) return '';
                const [width, dash, opacity] = value % strong === 0 ? [3.2, '11 3', 0.85] : [2, '7.5 5', 0.62];
                return `<path d="${closedPath(bend)}" fill="none" stroke="var(--ink-ochre)" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" opacity="${opacity}"/>`;
            })
        )
        .join('');
}

const MEADOW: Partial<Record<string, number>> = { fluss: 78, bach: 42 };

function drawMeadows({ lines, unit }: Scene): string {
    const banks = lines.flatMap(({ kind, points }) => {
        const width = MEADOW[kind];
        return width === undefined ? [] : [{ d: smoothPath(points), width: width * unit }];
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

/** Woods smaller than this many tile pixels across are left out. */
const SMALLEST_WOOD = 60;

function drawWoods({ uses, columns, rows, cell }: LandUse, toPixel: (position: [number, number]) => Point): string {
    const mask = { data: uses.map(use => Number(use === 'wood')), width: columns, height: rows };
    blur2(mask, 1);
    const [outline] = contours().size([columns, rows]).thresholds([0.5])(mask.data);
    if (outline === undefined) return '';
    const shapes = outline.coordinates.map(polygon =>
        polygon.map(ring => {
            const points = ring.map(([column = 0, row = 0]) =>
                toPixel([COVERAGE.west + column * cell, COVERAGE.north - row * cell])
            );
            return spaced(points, CONTOUR_BEND);
        })
    );
    return shapes
        .filter(([outer = []]) => {
            const xs = outer.map(({ x }) => x);
            return Math.max(...xs) - Math.min(...xs) > SMALLEST_WOOD;
        })
        .map(rings => {
            const d = rings
                .filter(ring => ring.length > 4)
                .map(closedPath)
                .join('');
            return `<path d="${d}" fill="${satin('verdigris')}" fill-rule="evenodd" stroke="${INK}" stroke-width="4" stroke-dasharray="10 2" stroke-linecap="round"/>`;
        })
        .join('');
}

const FURLONG = { metres: 175, pixels: 96 };

function drawFurlongs(scene: Scene): string {
    const { unit, width, height, places, useAt, alongAt } = scene;
    const step = Math.max(FURLONG.metres / resolutionOf(scene.level), FURLONG.pixels * unit);
    return drawFields({ seeds: scatter(scene, step, 1), size: { width, height }, unit, places, useAt, alongAt });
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

export function drawGround(level: number, terrain: Terrain, data: GroundData, land: LandUse): Ground {
    const tiles = tilesIn(COVERAGE, level);
    const [first] = tiles;
    const last = tiles.at(-1);
    if (first === undefined || last === undefined) throw new Error('COVERAGE is empty');

    const { west, north } = tileBounds(first);
    const resolution = resolutionOf(level);
    const toPixel = ([east, northing]: readonly [number, number]): Point => ({
        x: (east - west) / resolution,
        y: (north - northing) / resolution,
    });
    const topLeft = toPixel([COVERAGE.west, COVERAGE.north]);
    const bottomRight = toPixel([COVERAGE.east, COVERAGE.south]);
    const cellAt = ({ x, y }: Point): number => {
        const column = Math.floor((west + x * resolution - COVERAGE.west) / land.cell);
        const row = Math.floor((COVERAGE.north - north + y * resolution) / land.cell);
        return column < 0 || column >= land.columns || row < 0 ? -1 : row * land.columns + column;
    };
    const scene: Scene = {
        level,
        unit: UNITS[level] ?? 1,
        width: (last.column - first.column + 1) * TILE_SIZE,
        height: (last.row - first.row + 1) * TILE_SIZE,
        useAt: point => land.uses[cellAt(point)],
        alongAt: point => land.along[cellAt(point)] ?? 0,
        lines: data.lines
            .filter(({ points }) => points.some(isNear))
            .map(({ kind, points }) => ({ kind, points: points.map(toPixel) })),
        places: data.places.map(({ east, north: northing }) => toPixel([east, northing])),
        farms: loneFarms(data).map(toPixel),
        frame: { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y },
    };

    const { width, height } = scene;
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
        `<defs>${DEFS}</defs>` +
        drawWoods(land, toPixel) +
        drawMeadows(scene) +
        drawContours(terrain, scene, toPixel) +
        drawFurlongs(scene) +
        drawFarms(scene) +
        drawTreesAndHills(scene) +
        '</svg>';
    return {
        svg,
        size: { width, height },
        right: Math.round(bottomRight.x),
        origin: { column: first.column, row: first.row },
    };
}
