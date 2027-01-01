import type { Good, Harvest, Node, NodeId, Stream } from './book.ts';

/** The drawing, in units of its own. */
export const WIDTH = 360;
const HEIGHT = 620;
/** What stays empty where nobody lives between the village and the lords. */
const GAP = 230;

type Point = readonly [x: number, y: number];

const PLACES: Record<NodeId, Point> = {
    zehntherr: [60, 34],
    hoefe: [180, 34],
    graf: [300, 34],
    hof: [132, 262],
    ritter: [294, 262],
    dorf: [136, 462],
    grundherr: [72, 588],
    aussen: [286, 588],
};
const HALF: Point = [56, 27];

/** Who is there decides how the drawing is laid out. */
export interface Plan {
    hasManor: boolean;
    /** Only the village, without a manor or knights. */
    isLone: boolean;
    height: number;
}
export function planOf(nodes: readonly Pick<Node, 'id'>[]): Plan {
    const has = (wanted: NodeId) => nodes.some(({ id }) => id === wanted);
    const isLone = !has('hof') && !has('ritter');
    return { hasManor: has('hof'), isLone, height: isLone ? HEIGHT - GAP : HEIGHT };
}

/** Without a manor the knights move to its place, and without both the village moves up. */
export function placeOf(id: NodeId, { hasManor, isLone }: Plan): Point {
    if (id === 'ritter' && !hasManor) return [190, 262];
    const [x, y] = PLACES[id];
    return isLone && y > 262 ? [x, y - GAP] : [x, y];
}

/** Everything of one kind that goes the same way is one arrow. */
export interface Arrow {
    key: string;
    good: Good;
    amount: number;
    isOpen: boolean;
    /** Names all streams of the arrow. */
    what: readonly string[];
    path: string;
    head: string;
    width: number;
    label: Point;
}

/** Shift to the side and the place of the label on the way, where the middle would be taken. */
const LANES: Partial<Record<string, { shift?: number; at?: number }>> = {
    'hof>zehntherr:korn': { at: 0.45 },
    'hoefe>hof:korn': { at: 0.3 },
    'graf>ritter:korn': { shift: -38, at: 0.62 },
    'graf>ritter:geld': { shift: 0, at: 0.28 },
    'ritter>graf:arbeit': { shift: -38, at: 0.34 },
    'hof>dorf:korn': { shift: 0, at: 0.3 },
    'dorf>hof:korn': { shift: -42, at: 0.62 },
    'dorf>hof:arbeit': { shift: 40, at: 0.38 },
    'ritter>dorf:korn': { shift: 0, at: 0.3 },
    'dorf>ritter:arbeit': { shift: -36, at: 0.35 },
    'dorf>aussen:arbeit': { at: 0.55 },
    'dorf>grundherr:geld': { shift: 18, at: 0.3 },
    'dorf>grundherr:arbeit': { shift: -18, at: 0.62 },
    'aussen>dorf:korn': { shift: -34, at: 0.3 },
    'dorf>aussen:korn': { shift: 34, at: 0.66 },
    'ritter>aussen:korn': { at: 0.4 },
};

/** From the edge of a box to the edge of the next. */
function edgeOf([x, y]: Point, [dx, dy]: Point): Point {
    const scale = Math.min(HALF[0] / Math.abs(dx || 1e-6), HALF[1] / Math.abs(dy || 1e-6));
    return [x + dx * scale, y + dy * scale];
}

function pointedAt([x, y]: Point, angle: number, size: number): string {
    const corner = (turn: number) =>
        [x - Math.cos(angle + turn) * size, y - Math.sin(angle + turn) * size].map(Math.round);
    return `M${x + Math.cos(angle) * 4} ${y + Math.sin(angle) * 4}L${corner(0.6).join(' ')}L${corner(-0.6).join(' ')}Z`;
}

const widthOf = (good: Good, amount: number) => (good === 'korn' ? Math.min(12, Math.max(2.5, amount * 2)) : 3);

/** The tithe of the village passes the manor on the left. */
function aroundManor(size: number): Pick<Arrow, 'path' | 'head' | 'label'> {
    return {
        path: 'M80 462H44Q26 462 26 440V70',
        head: pointedAt([26, 66], -Math.PI / 2, size),
        label: [52, 205],
    };
}

function straight(
    from: Point,
    to: Point,
    shift: number,
    at: number,
    size: number
): Pick<Arrow, 'path' | 'head' | 'label'> {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const length = Math.hypot(dx, dy);
    const side: Point = [(-dy / length) * shift, (dx / length) * shift];
    const start = edgeOf(from, [dx, dy]);
    const end = edgeOf(to, [-dx, -dy]);
    const [a, b]: [Point, Point] = [
        [start[0] + side[0], start[1] + side[1]],
        [end[0] + side[0], end[1] + side[1]],
    ];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return {
        path: `M${a.map(Math.round).join(' ')}L${b.map(Math.round).join(' ')}`,
        head: pointedAt(b, angle, size),
        label: [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at],
    };
}

/** What is drawn in a year. Streams that run dry are left out. */
export function arrowsOf(streams: readonly Stream[], harvest: Harvest, plan: Plan): Arrow[] {
    const keyOf = ({ from, to, good }: Stream) => `${from}>${to}:${good}`;
    return [...new Set(streams.map(keyOf))].flatMap(key => {
        const group = streams.filter(stream => keyOf(stream) === key);
        const [first] = group;
        const amount = group.reduce((sum, stream) => sum + stream.amount[harvest], 0);
        if (first === undefined || amount < 0.05) return [];
        const { from, to, good, isOpen = false } = first;
        const width = widthOf(good, amount);
        const { shift = 0, at = 0.5 } = LANES[key] ?? {};
        const way =
            from === 'dorf' && to === 'zehntherr' && !plan.isLone
                ? aroundManor(width + 7)
                : straight(placeOf(from, plan), placeOf(to, plan), shift, at, width + 7);
        return [{ key, good, amount, isOpen, width, what: group.map(({ what }) => what), ...way }];
    });
}
