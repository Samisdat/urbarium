import { mkdirSync, writeFileSync } from 'node:fs';

import { isLine } from '@urbarium/scene';
import { loadFurlongs, loadParts } from '@urbarium/scene/load';
import sharp from 'sharp';

import { AREA, loadCorner } from '../src/farmsteads/corner.ts';
import { drawLayout } from '../src/farmsteads/drawing.ts';
import {
    bands,
    blockFor,
    fieldsOf,
    hectaresOf,
    isBeside,
    joined,
    reachOf,
    settle,
    yardOf,
} from '../src/farmsteads/layout.ts';
import { connect } from '../src/farmsteads/paths.ts';
import { placeFarms } from '../src/farmsteads/place.ts';
import { DATA_DIR } from '../src/fingerprint.ts';
import { inside } from '../src/geometry.ts';
import { sampler } from '../src/landuse.ts';

import type { Home } from '../src/farmsteads/layout.ts';
import type { Bundle } from '../src/furlongs/split.ts';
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
// Whoever needs most land chooses first, as when the places were found.
const residents = settled.toSorted((a, b) => b.hectares - a.hectares);
const { owners } = placeFarms([], plots, residents, []);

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
/**
 * The strips that belong to a farm of a village. The blocks outside were drawn before anybody knew whose they are (step
 * 18), so the fields here take their place.
 */
const old = ['duessel', 'schoeller']
    .flatMap(id => loadFurlongs(DATA_DIR, id))
    .filter(({ owners }) => owners !== undefined);
const taken = [
    ...bands(ways, VERGE),
    ...bands(roads, VERGE),
    ...bands(brooks, MEADOW),
    ...homes.map(yardOf),
    ...old.map(({ corners }) => corners),
];
/** What the corners and verges eat up has to be claimed on top, step by step. */
const MORE = [1, 1.15, 1.3, 1.5, 1.75, 2] as const;
const holders: (string | undefined)[] = owners.map(owner => {
    const resident = owner === undefined ? undefined : residents[owner];
    // Villages keep what they have, the single farms choose anew.
    return resident !== undefined && !homes.some(({ id }) => id === resident.id) ? resident.id : undefined;
});
const isUsable = plots.map(
    plot =>
        !old.some(({ corners }) => inside(plot, toPoints(corners))) &&
        !isBeside(plot, brooks, MEADOW + 10) &&
        !isBeside(
            plot,
            homes.map(home => [home.at]),
            26
        )
);
const fields = homes.map(home => {
    const wanted = residents.find(({ id }) => id === home.id)?.hectares ?? 0;
    let best = { bundles: [] as Bundle[], block: [] as number[] };
    for (const more of MORE) {
        const block = blockFor(
            home.at,
            wanted * more,
            plots,
            index => isUsable[index] === true && holders[index] === undefined
        );
        const own = block.flatMap(index => plots[index] ?? []);
        const bundles = fieldsOf({ plots: own, cell: land.cell }, taken, slope);
        if (hectaresOf(bundles) > hectaresOf(best.bundles)) best = { bundles, block };
        if (hectaresOf(best.bundles) >= wanted * 0.95) break;
    }
    for (const index of best.block) holders[index] = home.id;
    return { home, bundles: best.bundles };
});

for (const rank of ['grosser-bauer', 'bauer', 'koetter'] as const) {
    const all = fields.filter(({ home }) => home.rank === rank).map(({ bundles }) => hectaresOf(bundles));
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
const plan = { cells, cell: land.cell, brooks, roads, ways, old, fields, things: [...village, ...things] };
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
