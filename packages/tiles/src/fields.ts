import { Delaunay } from 'd3-delaunay';

import { INK, satin } from './embroidery/index.ts';
import { inside, toPoints } from './geometry.ts';

import type { Dye } from './embroidery/index.ts';
import type { LandUse } from './landuse.ts';
import type { Point } from '@urbarium/grid';

/** Three-field rotation: winter grain, summer grain and fallow that is grazed. */
const CROPS: readonly (readonly Dye[])[] = [
    ['ochre', 'buff'],
    ['weld', 'buff', 'ochre', 'buff'],
    ['buff', 'cream', 'weld', 'cream'],
];
/** A furlong is drawn when at least this share of it is arable. */
const MIN_ARABLE = 0.42;
const STRIP = 11;

interface Seed extends Point {
    random: (index: number) => number;
}

interface FieldsOptions {
    seeds: readonly Seed[];
    canvas: { left: number; top: number; width: number; height: number };
    unit: number;
    places: readonly Point[];
    useAt: (point: Point) => LandUse['uses'][number] | undefined;
    alongAt: (point: Point) => number;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Starts with the highest corner, so the stitches of the outline meet when two blocks draw the same furlong. */
function fromTop(corners: readonly [number, number][]): [number, number][] {
    const top = corners.reduce((best, [, y], index) => (y < (corners[best]?.[1] ?? Infinity) ? index : best), 0);
    return [...corners.slice(top), ...corners.slice(0, top)];
}

/** Points spread evenly over a polygon. */
function samples(polygon: readonly Point[]): Point[] {
    const xs = polygon.map(({ x }) => x);
    const ys = polygon.map(({ y }) => y);
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top];
    return Array.from({ length: 49 }, (_, index) => ({
        x: left + (((index % 7) + 0.5) / 7) * width,
        y: top + ((Math.floor(index / 7) + 0.5) / 7) * height,
    })).filter(point => inside(point, polygon));
}

/** Parallel strips across the whole furlong, cut off by its outline. */
function strips(polygon: readonly Point[], angle: number, dyes: readonly Dye[], width: number): string {
    const direction = { x: Math.cos(angle), y: Math.sin(angle) };
    const across = polygon.map(({ x, y }) => -x * direction.y + y * direction.x);
    const along = polygon.map(({ x, y }) => x * direction.x + y * direction.y);
    const [start, end] = [Math.min(...along), Math.max(...along)];
    const first = Math.min(...across);
    const count = Math.ceil((Math.max(...across) - first) / width);
    const corner = (u: number, v: number) =>
        `${round(u * direction.x - v * direction.y)} ${round(u * direction.y + v * direction.x)}`;
    return Array.from({ length: count }, (_, index) => {
        const [top, bottom] = [first + index * width, first + (index + 1) * width];
        const dye = dyes[index % dyes.length] ?? 'buff';
        return `<path d="M${corner(start, top)}L${corner(end, top)}L${corner(end, bottom)}L${corner(start, bottom)}Z" fill="${satin(dye)}" stroke="${INK}" stroke-width="1.3"/>`;
    }).join('');
}

/** Furlongs of a common field: bundles of long strips that follow the slope. Shape and crop are ornament. */
export function drawFields({ seeds, canvas, unit, places, useAt, alongAt }: FieldsOptions): string {
    const cells = Delaunay.from(
        seeds,
        ({ x }) => x,
        ({ y }) => y
    ).voronoi([canvas.left, canvas.top, canvas.left + canvas.width, canvas.top + canvas.height]);

    return seeds
        .map((seed, index) => {
            const cell = cells.cellPolygon(index) as [number, number][] | null;
            if (cell === null || toPoints(seed, places) < 70 * unit) return '';
            // A narrow balk stays between two furlongs.
            const polygon = fromTop(cell.slice(1)).map(([x, y]) => ({
                x: seed.x + (x - seed.x) * 0.93,
                y: seed.y + (y - seed.y) * 0.93,
            }));
            const inner = samples(polygon);
            const uses = inner.map(useAt);
            const share = (wanted: string) => uses.filter(use => use === wanted).length / inner.length;
            if (share('arable') < MIN_ARABLE || share('meadow') > 0.15 || share('wood') > 0.15 || share('orchard') > 0)
                return '';

            const d = `M${polygon.map(({ x, y }) => `${round(x)} ${round(y)}`).join('L')}Z`;
            const dyes = CROPS[Math.floor(seed.random(2) * CROPS.length)] ?? [];
            const angle = alongAt(seed) + (seed.random(3) - 0.5) * 0.3;
            return (
                `<clipPath id="furlong-${index}"><path d="${d}"/></clipPath>` +
                `<g clip-path="url(#furlong-${index})">${strips(polygon, angle, dyes, STRIP * unit)}</g>` +
                `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-dasharray="8 1.4" stroke-linejoin="round"/>`
            );
        })
        .join('');
}
