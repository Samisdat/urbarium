import { cornersOf, isBox, isLine, isRound, stripsOf } from '@urbarium/scene';

import type { Terrain } from '../heights.ts';
import type { Bounds } from '@urbarium/grid';
import type { Box, Furlong, Ground, Line, Part, Round, Scene, StripState, Thing, ThingKind } from '@urbarium/scene';

const radians = (degrees = 0) => (degrees * Math.PI) / 180;
const isWater = (kind: ThingKind) => kind === 'fluss' || kind === 'bach' || kind === 'muehlgraben';

/** Numbers that renderer.cpp knows the roofs by. */
const ROOFS = { stroh: 0, schindel: 1, schiefer: 2 } as const;
const ROUND_ROOF = 3;
/** Small things without a roof: round ones of clay and straw, square ones of wood, and the backs of animals. */
const LUMPS: Partial<Record<ThingKind, number>> = {
    brunnen: 4,
    backofen: 5,
    bienenstand: 6,
    garbenhaufen: 6,
    karren: 7,
    holzstapel: 7,
    muehlrad: 7,
    kalkofen: 8,
    kalkhaufen: 9,
    schlackenhaufen: 10,
    rind: 11,
    schaf: 12,
    schwein: 13,
    ferkel: 13,
    pferd: 14,
    hirte: 15,
    koehler: 15,
    meiler: 16,
    koehlerhuette: 17,
    holzkohle: 10,
};
/** Patches of ground. The names follow renderer.cpp: earth, beds, grass, churchyard, dung, green of a village, quarry, grave. */
const PATCH = { earth: 0, beds: 1, churchyard: 3, moat: 4, dung: 6, green: 8, quarry: 14, grave: 15 } as const;
const FENCE = 0;
const WALL = 2;
/** From this seed on a patch has corners instead of a round edge. */
const SQUARE_SEED = 5000;

const segments = ({ line, width, kind }: Line): number[] => {
    let along = 0;
    return line.slice(1).flatMap(([bx, by], index) => {
        const [ax, ay] = line[index] ?? [bx, by];
        const start = along;
        along += Math.hypot(bx - ax, by - ay);
        return [ax, ay, bx, by, Number(isWater(kind)), width, start];
    });
};

const walls = ({ line, width, height = 1, kind }: Line): number[] =>
    line.slice(1).flatMap(([bx, by], index) => {
        const [ax, ay] = line[index] ?? [bx, by];
        return [ax, ay, bx, by, kind === 'mauer' ? WALL : FENCE, width, height];
    });

const roofOf = ({ kind, roof = 'stroh' }: Box) => LUMPS[kind] ?? ROOFS[roof];

function house(thing: Box, seed: number): number[] {
    const { at, angle, size, height = 1, ridge = height, hip = 0 } = thing;
    return [...at, ...size, radians(angle), height, ridge, roofOf(thing), hip, seed];
}

/** The nave has a high middle and two low aisles, like Clemen describes it. */
function nave(thing: Box, seed: number): number[] {
    const [length, width] = thing.size;
    const aisles = { ...thing, height: 3.8, ridge: 6.9 };
    return [...house(aisles, seed), ...house({ ...thing, size: [length, width * 0.46] }, seed + 1)];
}

function lump({ at, radius, height = 1, kind }: Round, seed: number): number[] {
    const eave = kind === 'apsis' ? height : 0.2;
    return [
        ...at,
        2 * radius,
        2 * radius,
        0,
        eave,
        kind === 'apsis' ? height + 1.6 : height,
        LUMPS[kind] ?? ROUND_ROOF,
        0,
        seed,
    ];
}

function patch(thing: Thing, seed: number): number[] {
    if (isRound(thing)) {
        const { at, radius, kind } = thing;
        if (kind === 'kirchhof') return [PATCH.churchyard, ...at, radius, radius, radians(-13), seed];
        return kind === 'misthaufen' ? [PATCH.dung, ...at, radius * 1.3, radius, 0.4, seed] : [];
    }
    if (isBox(thing)) {
        const { at, size, angle, kind } = thing;
        const half = [size[0] / 2, size[1] / 2];
        if (kind === 'garten') return [PATCH.beds, ...at, ...half, radians(angle), seed];
        if (kind === 'grab') return [PATCH.grave, ...at, ...half, radians(angle), seed];
        if (kind === 'steinbruch') return [PATCH.quarry, ...at, ...half, radians(angle), seed];
        return kind === 'hofplatz' ? [PATCH.earth, ...at, ...half, radians(angle), seed] : [];
    }
    if (thing.kind !== 'graben') return [];
    // The ditch is drawn as the outer 6 m of a square.
    const xs = thing.line.map(([x]) => x);
    const ys = thing.line.map(([, y]) => y);
    const [[ax, ay] = [0, 0], [bx, by] = [0, 0], [cx, cy] = [0, 0]] = thing.line;
    const middle = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const half = [(Math.hypot(bx - ax, by - ay) + thing.width) / 2, (Math.hypot(cx - bx, cy - by) + thing.width) / 2];
    return [PATCH.moat, ...middle, ...half, Math.atan2(by - ay, bx - ax), SQUARE_SEED + seed];
}

const HOUSES = new Set<ThingKind>([
    'turm',
    'wohnstallhaus',
    'pfarrhaus',
    'herrenhaus',
    'scheune',
    'stall',
    'speicher',
    'steinspeicher',
    'schuppen',
    'muehle',
    'schmiede',
    'muehlrad',
    'karren',
    'holzstapel',
    'rind',
    'schaf',
    'schwein',
    'ferkel',
    'pferd',
]);
const TREES: Partial<Record<ThingKind, number>> = { baum: 0, obstbaum: 3, strauch: 4 };

function buildings(thing: Thing, seed: number): number[] {
    if (isBox(thing)) {
        if (thing.kind === 'langhaus') return nave(thing, seed);
        return HOUSES.has(thing.kind) ? house(thing, seed) : [];
    }
    return isRound(thing) && (thing.kind === 'apsis' || thing.kind in LUMPS) ? lump(thing, seed) : [];
}

const tree = (thing: Thing): number[] => {
    const kind = TREES[thing.kind];
    return kind === undefined || !isRound(thing) ? [] : [...thing.at, thing.radius, thing.height ?? 8, kind];
};

const SPANS = new Set<ThingKind>(['bruecke', 'wehr']);
/** Planks across the water, to walk on or to hold it back. */
function bridge(thing: Thing): number[] {
    if (!SPANS.has(thing.kind) || !isBox(thing)) return [];
    const [a = [0, 0], b = a, c = a, d = a] = cornersOf(thing);
    const ends = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, (b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    return [...ends, 3, thing.size[1], thing.height ?? 0.4];
}

/** Trodden grass around every house, so no wood grows into the village. */
function green({ kind, things }: Part, seed: number): number[] {
    // A charcoal burner works among the stumps, there is no village green.
    if (kind === 'umgebung' || kind === 'herde' || things.some(thing => thing.kind === 'meiler')) return [];
    const spots = things.flatMap(thing => (isLine(thing) ? [] : [thing.at]));
    const [xs, ys] = [spots.map(([x]) => x), spots.map(([, y]) => y)];
    const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return [
        PATCH.green,
        (west + east) / 2,
        (south + north) / 2,
        (east - west) / 2 + 17,
        (north - south) / 2 + 17,
        0,
        seed,
    ];
}

/** Numbers that renderer.cpp knows the strips by. */
const STATE: Record<StripState, number> = { stoppeln: 0, garben: 1, reif: 2, gepfluegt: 3, unkraut: 4 };

/** Direction, first strip, width of the strips and a seed, then the corners and what every strip looks like. */
function furlongNumbers(furlong: Furlong, seed: number): number[] {
    const { from, width } = stripsOf(furlong);
    const { angle, states, corners } = furlong;
    const looks = states.map(state => STATE[state]);
    return [radians(angle), from, width, seed, corners.length, looks.length, ...corners.flat(), ...looks];
}

/** Numbers that renderer.cpp knows the woods and meadows by. */
const USE: Record<Ground['use'], number> = { niederwald: 0, hochwald: 1, wiese: 2 };

/** Kind, winters since the cut and the number of rings, then every ring with the number of its corners. */
const groundNumbers = ({ use, age = 0, rings }: Ground): number[] => [
    USE[use],
    age,
    rings.length,
    ...rings.flatMap(ring => [ring.length, ...ring.flat()]),
];

/** Everything renderer.cpp needs for one picture, in the order in which it reads it. */
export function numbersFor(scene: Scene, area: Bounds, metres: number, terrain: Terrain): Float64Array {
    const things = scene.parts.flatMap(part => part.things);
    const lines = things.filter(isLine);
    const road = lines.filter(({ kind }) => isWater(kind) || kind === 'weg' || kind === 'zugang').flatMap(segments);
    const patches = [...scene.parts.flatMap(green), ...things.flatMap((thing, index) => patch(thing, index + 50))];
    const houses = things.flatMap((thing, index) => buildings(thing, index * 3 + 7));
    const trees = things.flatMap(tree);
    const barriers = [
        ...lines.filter(({ kind }) => kind === 'zaun' || kind === 'mauer').flatMap(walls),
        ...things.flatMap(bridge),
    ];
    const furlongs = scene.furlongs.flatMap(furlongNumbers);
    const grounds = scene.grounds.flatMap(groundNumbers);
    const [west, north] = terrain.positionOf(0, 0);
    const [next] = terrain.positionOf(1, 0);
    const head = [
        Math.round((area.east - area.west) / metres),
        Math.round((area.north - area.south) / metres),
        area.west,
        area.north,
        metres,
        terrain.width,
        terrain.height,
        west,
        north,
        next - west,
        road.length / 7,
        patches.length / 7,
        houses.length / 10,
        trees.length / 5,
        barriers.length / 7,
        furlongs.length,
        grounds.length,
    ];
    const parts = [head, terrain.heights, road, patches, houses, trees, barriers, furlongs, grounds];
    const numbers = new Float64Array(parts.reduce((sum, part) => sum + part.length, 0));
    let offset = 0;
    for (const part of parts) {
        numbers.set(part, offset);
        offset += part.length;
    }
    return numbers;
}
