import { BUILDINGS, cornersOf, furrowAt, isBox, isLine, isRound, stripsOf, turner } from '@urbarium/scene';

import type { Bundle } from '../furlongs/split.ts';
import type { Home } from './layout.ts';
import type { Bounds, Point } from '@urbarium/grid';
import type { Position, Thing } from '@urbarium/scene';

const EDGE = 30;
const INK = '#2f2a24';
const USES: Record<string, string> = { wood: '#bccfa9', meadow: '#dce9d0' };
const PASTURE = '#f3efe0';
/** Rye, oats and fallow. They take turns on the blocks of every farm. */
const CROPS = ['#e6cf95', '#eedc9c', '#dccdb4'];
const QUIET = new Set(['huhn', 'gans', 'ferkel', 'schaf', 'rind', 'pferd', 'schwein', 'hofplatz']);

interface Layout {
    area: Bounds;
    /** Pixels for a metre. */
    scale: number;
    cells: readonly (Point & { use: string | undefined })[];
    cell: number;
    brooks: readonly (readonly Point[])[];
    roads: readonly (readonly Point[])[];
    ways: readonly (readonly Point[])[];
    /** Fields that the map has already. */
    old: readonly Bundle[];
    /** One crop stands on a close, whatever the number of bundles in it. */
    fields: readonly { home: Home; closes: readonly (readonly Bundle[])[] }[];
    /** Farms on a place where nobody lived in 1846. */
    gone: readonly Point[];
    /** Places of 1846 that had nobody yet. */
    left: readonly Point[];
    things: readonly Thing[];
}

/** Circles around farms that were given up later, crosses on places of 1846 that had nobody yet. */
function marksOf(
    gone: readonly Point[],
    left: readonly Point[],
    spot: (x: number, y: number) => string,
    isNear: boolean
): string[] {
    const style = 'fill="none" stroke="#7a1fa2" stroke-width="4"';
    return [
        ...gone.map(({ x, y }) => {
            const [cx, cy] = spot(x, y).split(',');
            return `<circle cx="${cx}" cy="${cy}" r="${isNear ? 60 : 24}" ${style}/>`;
        }),
        ...left.map(({ x, y }) => `<path d="M${spot(x, y)}m-9 -9l18 18m0 -18l-18 18" ${style}/>`),
    ];
}

/** A plan of farms, paths and fields as they would stand, before anything of it gets into the data (ADR 0051, stage 4). */
export function drawLayout({
    area,
    scale,
    cells,
    cell,
    brooks,
    roads,
    ways,
    old,
    fields,
    gone,
    left,
    things,
}: Layout): string {
    const [width, height] = [
        (area.east - area.west) * scale + 2 * EDGE,
        (area.north - area.south) * scale + 2 * EDGE + 50,
    ];
    const spot = (x: number, y: number) =>
        `${((x - area.west) * scale + EDGE).toFixed(1)},${((area.north - y) * scale + EDGE).toFixed(1)}`;
    const isClose = (x: number, y: number) =>
        x > area.west - 400 && x < area.east + 400 && y > area.south - 400 && y < area.north + 400;
    const line = (points: readonly Point[], style: string) =>
        points.some(({ x, y }) => isClose(x, y))
            ? `<polyline points="${points.map(({ x, y }) => spot(x, y)).join(' ')}" fill="none" ${style}/>`
            : '';
    const shape = (corners: readonly Position[], style: string) =>
        `<polygon points="${corners.map(([x, y]) => spot(x, y)).join(' ')}" ${style}/>`;
    const isNear = scale > 1;
    const balks = (bundle: Bundle): string => {
        const { from, width: wide } = stripsOf(bundle);
        const back = turner(-bundle.angle);
        return Array.from({ length: bundle.strips - 1 }, (_, index) => {
            const v = from + wide * (index + 1);
            const furrow = furrowAt(bundle, v);
            if (furrow === undefined) return '';
            const [a, b] = [back([furrow[0], v]), back([furrow[1], v])];
            return `<path d="M${spot(...a)}L${spot(...b)}" stroke="#b9a36a" stroke-width="${isNear ? 1 : 0.5}"/>`;
        }).join('');
    };
    const dot = ({ at, kind, radius }: Extract<Thing, { radius: number }>): string => {
        const [cx, cy] = spot(...at).split(',');
        const fill = kind === 'obstbaum' || kind === 'baum' ? '#8fae78' : '#b7a58c';
        return `<circle cx="${cx}" cy="${cy}" r="${Math.max(1, radius * scale).toFixed(1)}" fill="${fill}" stroke="${INK}" stroke-width="0.4"/>`;
    };
    const draw = (thing: Thing): string => {
        if (isLine(thing)) {
            const points = thing.line.map(([x, y]) => ({ x, y }));
            if (thing.kind === 'zugang') return line(points, `stroke="#a98d66" stroke-width="${thing.width * scale}"`);
            return thing.kind === 'zaun' && isNear ? line(points, `stroke="${INK}" stroke-width="1.2"`) : '';
        }
        if (!isClose(...thing.at) || (QUIET.has(thing.kind) && !isNear)) return '';
        if (isRound(thing)) return isNear ? dot(thing) : '';
        if (!isBox(thing)) return '';
        const isBuilding = (BUILDINGS as readonly string[]).includes(thing.kind);
        const fill = isBuilding ? '#9c4a32' : thing.kind === 'garten' ? '#a9c48d' : '#e4d8bf';
        return shape(
            cornersOf(thing),
            `fill="${fill}" stroke="${INK}" stroke-width="${isBuilding ? (isNear ? 1.5 : 1) : 0.4}"`
        );
    };
    const size = cell * scale + 0.6;
    const [right, bottom] = [width - EDGE, height - EDGE - 50];
    const bar = isNear ? 100 : 1000;
    return [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width)}" height="${Math.round(height)}">`,
        `<rect width="100%" height="100%" fill="#fff"/>`,
        `<clipPath id="map"><path d="M${EDGE} ${EDGE}H${right}V${bottom}H${EDGE}Z"/></clipPath><g clip-path="url(#map)">`,
        `<rect width="100%" height="100%" fill="${PASTURE}"/>`,
        ...cells
            .filter(({ x, y, use }) => use !== undefined && use in USES && isClose(x, y))
            .map(({ x, y, use }) => {
                const [left, top] = spot(x - cell / 2, y + cell / 2).split(',');
                return `<rect x="${left}" y="${top}" width="${size}" height="${size}" fill="${USES[use ?? '']}"/>`;
            }),
        ...old.map(bundle => shape(bundle.corners, 'fill="#d9d3c4" stroke="#8a8271" stroke-width="1"') + balks(bundle)),
        ...fields.flatMap(({ closes }) =>
            closes.flatMap((bundles, index) =>
                bundles.map(
                    bundle =>
                        shape(
                            bundle.corners,
                            `fill="${CROPS[index % 3]}" stroke="#7d6a3a" stroke-width="${isNear ? 2 : 1}"`
                        ) + balks(bundle)
                )
            )
        ),
        ...brooks.map(brook => line(brook, `stroke="#5f93b8" stroke-width="${Math.max(2.5, 2 * scale)}"`)),
        ...roads.map(road => line(road, `stroke="#7a5c3a" stroke-width="${Math.max(4, 4 * scale)}"`)),
        ...ways.map(way => line(way, `stroke="#a98d66" stroke-width="${Math.max(2.2, 2 * scale)}"`)),
        ...things.map(draw),
        ...marksOf(gone, left, spot, isNear),
        '</g>',
        `<path d="M${EDGE} ${EDGE}H${right}V${bottom}H${EDGE}Z" fill="none" stroke="${INK}" stroke-width="2"/>`,
        `<path d="M${right - bar * scale} ${bottom + 16}v10h${bar * scale}v-10" fill="none" stroke="${INK}" stroke-width="3"/>`,
        `<text x="${right - bar * scale}" y="${bottom + 50}" font-family="DejaVu Sans, sans-serif" font-size="22" fill="${INK}">${isNear ? '100 m' : '1 km'}</text>`,
        `<text x="${EDGE}" y="${bottom + 38}" font-family="DejaVu Sans, sans-serif" font-size="22" fill="${INK}">Entwurf, alles angenommen. Grau: Felder der Dörfer. Kreis: Hof, der später aufgegeben wurde. Kreuz: Hofstelle von 1846, 1303 noch leer</text>`,
        '</svg>',
    ].join('\n');
}
