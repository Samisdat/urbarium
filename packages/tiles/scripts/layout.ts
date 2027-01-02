import { mkdirSync, writeFileSync } from 'node:fs';

import { isLine } from '@urbarium/scene';
import { loadFurlongs, loadParts } from '@urbarium/scene/load';
import sharp from 'sharp';

import { drawn as drawnByLot, likeness, resettle } from '../src/farmsteads/abandoned.ts';
import { closesOf, share } from '../src/farmsteads/closes.ts';
import { AREA, isHere, loadCorner } from '../src/farmsteads/corner.ts';
import { drawLayout } from '../src/farmsteads/drawing.ts';
import { bands, groundOf, hectaresOf, isBeside, joined, reachOf, settle, yardOf } from '../src/farmsteads/layout.ts';
import { connect } from '../src/farmsteads/paths.ts';
import { placeFarms } from '../src/farmsteads/place.ts';
import { DATA_DIR } from '../src/fingerprint.ts';
import { divide } from '../src/furlongs/split.ts';
import { inside, toLines, toPoints as distanceTo } from '../src/geometry.ts';
import { sampler } from '../src/landuse.ts';

import type { Home } from '../src/farmsteads/layout.ts';
import type { Point } from '@urbarium/grid';
import type { Position, Thing } from '@urbarium/scene';

/** Metres of grass beside a way, and of meadow beside a brook, as around the villages (step 18). */
const VERGE = 5;
const MEADOW = 28;
const OUT = new URL('../download/', import.meta.url).pathname;

const { data, terrain, land, cells, plots, settled } = await loadCorner();
const { at, gradient } = sampler(terrain);
const isHome = <T extends { rank?: string }>(house: T): house is T & { rank: Home['rank'] } =>
    house.rank === 'koetter' || house.rank === 'bauer' || house.rank === 'grosser-bauer';
const toPoints = (line: readonly Position[]): Point[] => line.map(([x, y]) => ({ x, y }));
const village = loadParts(DATA_DIR, 'duessel').flatMap(({ things }) => things);
const drawn = new Set(loadParts(DATA_DIR, 'duessel').map(({ id }) => id));
const brooks = data.lines
    .filter(({ kind }) => kind === 'bach' || kind === 'fluss')
    .map(({ points }) => toPoints(points));
const roads = [
    ...data.lines.filter(({ kind }) => kind === 'strasse' || kind === 'weg').map(({ points }) => toPoints(points)),
    ...village.filter(isLine).flatMap(({ kind, line }) => (kind === 'weg' ? [toPoints(line)] : [])),
];
/**
 * The strips that belong to a farm of a village. The blocks outside were drawn before anybody knew whose they are (step
 * 18), so the fields here take their place.
 */
const old = ['duessel', 'schoeller']
    .flatMap(id => loadFurlongs(DATA_DIR, id))
    .filter(({ owners }) => owners !== undefined);
/** Households of each rank that lived on a place nobody lived on in 1846: 7 of 38, an assumption of our own. */
const GONE = { 'grosser-bauer': 1, bauer: 3, koetter: 3 } as const;
const SEED = 1303;
/** Metres to a place of 1846. Closer than this it is the same place. */
const SAME = 130;
/** Metres to a way or a brook, so that there is room for the yard of a large farm. */
const CLEAR = 35;
/** Steeper ground has no room for a yard. */
const LEVEL = 0.13;

const places1846 = data.farms.map(([x, y]) => ({ x, y }));
/** Metres above or below the ground around. Farms of 1846 stand in hollows a little more often. */
const rise = ({ x, y }: Point) => {
    const ring = Array.from({ length: 16 }, (_, step) => (step * Math.PI) / 8);
    const mean = ring.reduce((sum, turn) => sum + at(x + 150 * Math.cos(turn), y + 150 * Math.sin(turn)), 0) / 16;
    return at(x, y) - mean;
};
const weigh = likeness(places1846.filter(isHere), cells, [
    { at: point => toLines(point, brooks), bounds: [25, 60, 120, 200, 300, 450] },
    { at: rise, bounds: [-4, -2, -0.5, 0.5, 2] },
]);
const free = plots.filter(plot => {
    const { x, y } = gradient(plot);
    return (
        Math.hypot(x, y) < LEVEL &&
        distanceTo(plot, places1846) > SAME &&
        toLines(plot, [...brooks, ...roads]) > CLEAR &&
        !old.some(({ corners }) => inside(plot, toPoints(corners)))
    );
});
const ruled = new Set(
    data.settlements.flatMap(({ houses }) =>
        // The mill needs its brook.
        houses.flatMap(({ id, rank, craft }) => (rank.basis === 'regel' && craft === undefined ? [id] : []))
    )
);
const leaving = drawnByLot(
    settled.filter(({ id }) => ruled.has(id)),
    GONE,
    SEED
);
// Whoever needs most land chooses first, as when the places were found.
const residents = resettle(settled, leaving, free, weigh, SEED).toSorted((a, b) => b.hectares - a.hectares);
const { owners } = placeFarms([], plots, residents, []);
for (const { id, name, rank } of leaving) {
    const { x = 0, y = 0 } = residents.find(resident => resident.id === id) ?? {};
    process.stdout.write(
        `verlegt: ${id} (${rank}, ${name}) nach ${x}, ${y}, ${Math.round(toLines({ x, y }, brooks))} m zum Bach\n`
    );
}

const homes = residents
    .filter(isHome)
    .filter(({ id }) => !drawn.has(id))
    .map(({ id, name, rank, x, y }): Home => ({ id, name, rank, at: { x, y }, reason: 'Entwurf' }));

const useAt = (point: Point) => {
    const column = Math.floor((point.x - land.west) / land.cell);
    const row = Math.floor((land.north - point.y) / land.cell);
    return land.uses[row * land.columns + column];
};
const owned = new Set(plots.flatMap(({ x, y }, index) => (owners[index] === undefined ? [] : [`${x} ${y}`])));
const isField = ({ x, y }: Point) => {
    const east = land.west + (Math.floor((x - land.west) / land.cell) + 0.5) * land.cell;
    const north = land.north - (Math.floor((land.north - y) / land.cell) + 0.5) * land.cell;
    return owned.has(`${east} ${north}`);
};
const { paths, lost } = connect(
    homes.map(({ at: { x, y }, rank }) => ({ x, y, reach: reachOf(rank) })),
    roads,
    AREA,
    {
        heightAt: ({ x, y }) => at(x, y),
        isWet: point => useAt(point) === 'meadow',
        isField,
        isBrook: point => isBeside(point, brooks, 7),
    }
);
if (lost.length > 0) throw new Error(`ohne Weg: ${lost.map(farm => homes[farm]?.name).join(', ')}`);

const things: Thing[] = [];
const ways: Point[][] = [];
const missing: string[] = [];
for (const path of paths) {
    const home = homes[path.farm];
    if (home === undefined) continue;
    const { part, left, way } = settle(home, path, things);
    things.push(...part.things);
    ways.push(joined(way, [...roads, ...ways]));
    if (left.length > 0) missing.push(`${home.id}: ${left.join(', ')}`);
}

const slope = (ring: Position[]) => {
    const middle = (axis: 0 | 1) => ring.reduce((sum, corner) => sum + corner[axis], 0) / ring.length;
    const { x, y } = gradient({ x: middle(0), y: middle(1) });
    return { angle: (Math.atan2(x, -y) * 180) / Math.PI, steep: Math.hypot(x, y) };
};
const taken = [
    ...bands(ways, VERGE),
    ...bands(roads, VERGE),
    ...bands(brooks, MEADOW),
    ...homes.map(yardOf),
    ...old.map(({ corners }) => corners),
];
/** Hectares of one close. Big farms hedge in bigger ones. */
const CLOSE: Record<Home['rank'], number> = { koetter: 1.1, bauer: 2.1, 'grosser-bauer': 3 };
const claims = homes.map(({ id, rank, at: { x, y } }) => ({
    x,
    y,
    hectares: residents.find(resident => resident.id === id)?.hectares ?? 0,
    close: CLOSE[rank],
}));
const ground = groundOf({ plots, cell: land.cell });
const closes = closesOf(ground.land, [...taken, ...ground.holes], claims, ring => slope(ring).angle);
const bundlesOf = new Map(closes.map(close => [close, divide(close.ring, slope)] as const));
const shares = share(closes, claims, close => hectaresOf(bundlesOf.get(close) ?? []));
const walks = shares
    .map((own, index) => {
        const { x = 0, y = 0 } = claims[index] ?? {};
        const ways = own.map(({ ring }) => Math.min(...ring.map(corner => Math.hypot(corner[0] - x, corner[1] - y))));
        return { id: homes[index]?.id, far: Math.round(Math.max(0, ...ways)) };
    })
    .toSorted((a, b) => b.far - a.far);
process.stdout.write(
    `Die weitesten Wege vom Haus zum Feld: ${walks
        .slice(0, 4)
        .map(({ id, far }) => `${id} ${far} m`)
        .join(', ')}\n`
);
const fields = homes.map((home, index) => ({
    home,
    closes: (shares[index] ?? []).map(close => bundlesOf.get(close) ?? []),
}));

for (const rank of ['grosser-bauer', 'bauer', 'koetter'] as const) {
    const all = fields.filter(({ home }) => home.rank === rank).map(({ closes: own }) => hectaresOf(own.flat()));
    const mean = all.reduce((sum, hectares) => sum + hectares, 0) / all.length;
    process.stdout.write(
        `${rank}: ${all.length} Höfe, im Mittel ${mean.toFixed(1)} ha Streifen, mindestens ${Math.min(...all).toFixed(1)}\n`
    );
}
const metres = ways.map(way =>
    way.slice(1).reduce((sum, { x, y }, index) => {
        const from = way[index] ?? { x, y };
        return sum + Math.hypot(x - from.x, y - from.y);
    }, 0)
);
process.stdout.write(
    `${ways.length} neue Wege, zusammen ${(metres.reduce((a, b) => a + b, 0) / 1000).toFixed(1)} km, der längste ${Math.round(Math.max(...metres))} m\n`
);
if (missing.length > 0) process.stdout.write(`Ohne Platz auf dem Hof:\n${missing.join('\n')}\n`);

mkdirSync(OUT, { recursive: true });
const plan = {
    cells,
    cell: land.cell,
    brooks,
    roads,
    ways,
    old,
    fields,
    gone: residents.filter(({ id }) => leaving.some(house => house.id === id)),
    left: leaving,
    things: [...village, ...things],
};
/** One picture of the corner, and two places where somebody can see the yards. */
const VIEWS = [
    { name: 'plan-ecke', area: AREA, scale: 0.44 },
    { name: 'plan-nahe-a', area: { west: 361_500, east: 362_300, south: 5_681_450, north: 5_682_250 }, scale: 1.5 },
    { name: 'plan-nahe-b', area: { west: 360_250, east: 361_050, south: 5_680_000, north: 5_680_800 }, scale: 1.5 },
];
for (const { name, area, scale } of VIEWS) {
    const svg = drawLayout({ ...plan, area, scale });
    writeFileSync(`${OUT}${name}.svg`, svg);
    await sharp(Buffer.from(svg)).png().toFile(`${OUT}${name}.png`);
}
