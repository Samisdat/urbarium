import type { placeFarms, Plot, Rank, Settled } from './place.ts';
import type { Line } from '@urbarium/data';
import type { Bounds, Point } from '@urbarium/grid';

const SCALE = 0.44;
const EDGE = 40;
const LEGEND = 270;
const USES: Record<string, string> = { wood: '#b9cba6', meadow: '#dbe8cf', pasture: '#f1eddc', arable: '#f1eddc' };
const LAND: Record<Rank | 'settled', string> = {
    'grosser-bauer': '#e0a96d',
    bauer: '#ecd08f',
    koetter: '#cdb6d6',
    settled: '#c9c3b8',
};
const INK = '#2f2a24';

interface Plan {
    area: Bounds;
    cells: readonly (Point & { use: string | undefined })[];
    cell: number;
    plots: readonly Plot[];
    settled: readonly Settled[];
    result: ReturnType<typeof placeFarms>;
    lines: readonly Pick<Line, 'kind' | 'points'>[];
}

/** One sign per rank, so the plan can be read without colours. */
function sign(rank: Rank | 'settled', x: number, y: number): string {
    const style = `fill="${rank === 'settled' ? INK : '#fff'}" stroke="${INK}"`;
    if (rank === 'koetter') return `<circle cx="${x}" cy="${y}" r="8" ${style} stroke-width="3"/>`;
    const half = rank === 'grosser-bauer' ? 15 : 10;
    return `<rect x="${x - half}" y="${y - half}" width="${2 * half}" height="${2 * half}" ${style} stroke-width="${half / 3}"/>`;
}

/** Shows where the farms would stand and which land they plough, for a decision before anything gets into the data. */
export function drawPlan({ area, cells, cell, plots, settled, result, lines }: Plan): string {
    const width = Math.round((area.east - area.west) * SCALE) + 2 * EDGE;
    const mapHeight = Math.round((area.north - area.south) * SCALE);
    const height = mapHeight + EDGE + LEGEND;
    const X = (x: number) => Math.round((x - area.west) * SCALE + EDGE);
    const Y = (y: number) => Math.round((area.north - y) * SCALE + EDGE);
    const size = cell * SCALE + 0.6;
    const square = ({ x, y }: Point, fill: string) =>
        `<rect x="${((x - cell / 2 - area.west) * SCALE + EDGE).toFixed(1)}" y="${((area.north - y - cell / 2) * SCALE + EDGE).toFixed(1)}" width="${size}" height="${size}" fill="${fill}"/>`;
    const ownerRank = (owner: number) => result.farms[owner - settled.length]?.rank ?? 'settled';
    const text = (x: number, y: number, words: string, more = 'font-size="24"') =>
        `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" fill="${INK}" ${more}>${words}</text>`;
    const halo = 'stroke="#fff" stroke-width="6" paint-order="stroke" font-weight="bold" font-size="22"';
    const isShown = ([x, y]: readonly [number, number]) =>
        x >= area.west - 300 && x <= area.east + 300 && y >= area.south - 300 && y <= area.north + 300;
    const path = (points: readonly [number, number][], style: string) =>
        points.some(isShown)
            ? `<polyline points="${points.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="none" ${style}/>`
            : '';
    const row = mapHeight + EDGE;
    const key = (x: number, y: number, rank: Rank | 'settled', words: string) =>
        `<rect x="${x}" y="${y - 22}" width="34" height="34" fill="${LAND[rank]}"/>${sign(rank, x + 64, y - 5)}${text(x + 92, y + 4, words)}`;
    return [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
        `<rect width="${width}" height="${height}" fill="#fff"/>`,
        `<clipPath id="map"><rect x="${EDGE}" y="${EDGE}" width="${width - 2 * EDGE}" height="${mapHeight}"/></clipPath><g clip-path="url(#map)">`,
        ...cells.map(point => square(point, USES[point.use ?? ''] ?? '#f1eddc')),
        ...result.owners.flatMap((owner, index) => {
            const plot = plots[index];
            return owner === undefined || plot === undefined ? [] : [square(plot, LAND[ownerRank(owner)])];
        }),
        ...lines.map(({ kind, points }) =>
            kind === 'bach' || kind === 'fluss'
                ? path(points, 'stroke="#5f93b8" stroke-width="4"')
                : path(points, 'stroke="#8a6d4b" stroke-width="5" stroke-dasharray="14 7"')
        ),
        ...result.empty.map(
            ({ x, y }) => `<path d="M${X(x) - 7} ${Y(y) - 7}l14 14m0 -14l-14 14" stroke="#7a6f63" stroke-width="3"/>`
        ),
        ...settled.map(({ x, y }) => sign('settled', X(x), Y(y))),
        ...result.farms.flatMap(({ x, y, rank }, index) => [
            sign(rank, X(x), Y(y)),
            text(X(x) + 18, Math.max(EDGE + 28, Y(y) - 10), String(index + 1), halo),
        ]),
        '</g>',
        `<rect x="${EDGE}" y="${EDGE}" width="${width - 2 * EDGE}" height="${mapHeight}" fill="none" stroke="${INK}" stroke-width="2"/>`,
        key(EDGE, row + 50, 'grosser-bauer', 'Großer Bauer, 20 ha'),
        key(EDGE, row + 105, 'bauer', 'Bauer, 10 ha'),
        key(EDGE, row + 160, 'koetter', 'Kötter, 2 ha'),
        key(EDGE, row + 215, 'settled', 'gibt es schon'),
        `<path d="M710 ${row + 37}l16 16m0 -16l-16 16" stroke="#7a6f63" stroke-width="3"/>${text(752, row + 54, 'Hofstelle von 1846, bleibt leer')}`,
        `<path d="M700 ${row + 100}h36" stroke="#5f93b8" stroke-width="4"/>${text(752, row + 109, 'Bach')}`,
        `<path d="M700 ${row + 155}h36" stroke="#8a6d4b" stroke-width="5" stroke-dasharray="14 7"/>${text(752, row + 164, 'Straße oder Weg')}`,
        ...(['wood', 'meadow', 'pasture'] as const).map(
            (use, index) =>
                `<rect x="1320" y="${row + 28 + index * 55}" width="34" height="34" fill="${USES[use]}" stroke="#999"/>${text(1368, row + 54 + index * 55, { wood: 'Wald', meadow: 'Wiese', pasture: 'Weide' }[use])}`
        ),
        `<path d="M1750 ${row + 45}v12h${1000 * SCALE}v-12" fill="none" stroke="${INK}" stroke-width="3"/>${text(1750, row + 90, '1 km')}`,
        text(700, row + 219, 'Vorschlag. Alle neuen Höfe sind angenommen, kein Grabungsplan.'),
        '</svg>',
    ].join('\n');
}
