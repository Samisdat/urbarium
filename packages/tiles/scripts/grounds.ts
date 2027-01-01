import { mkdirSync, writeFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { areaOf, isLine, toText } from '@urbarium/scene';
import { loadFurlongs, loadParts, loadSettlement, settlementIds } from '@urbarium/scene/load';
import clipping from 'polygon-clipping';

import { farBounds } from '../src/aerial/files.ts';
import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from '../src/fingerprint.ts';
import { open } from '../src/furlongs/split.ts';
import { outlinesOf } from '../src/grounds/outlines.ts';
import { agesOf, plotsOf } from '../src/grounds/plots.ts';
import { loadTerrain } from '../src/heights.ts';
import { estimateLandUse } from '../src/landuse.ts';
import { loadSoil } from '../src/soil-hints.ts';

import type { Ground, Part, Position } from '@urbarium/scene';

/** Tonnes of firewood a year (step 18). A priest burns as much as a farmer, knights as much as a large one. */
const FIREWOOD = { koetter: 4, bauer: 6, 'grosser-bauer': 9, fronhof: 20, rittersitz: 9 } as const;
/**
 * Tonnes of wood a year for the charcoal of the smithy: one small kiln of 16 stacked cubic metres (KuLaDig), at half a
 * tonne each (ADR 0047). Wood for lime is no yearly need and comes from the high wood.
 */
const CHARCOAL = 8;
/** Tonnes that grow on one hectare in a year, and years until a plot is cut again (step 18). */
const GROWTH = 2;
const ROTATION = 20;
/** Winters until the shoots are out of reach of the animals, and metres that a herd keeps from younger plots. */
const SAFE = 6;
const AWAY = 60;
/** Square metres. Smaller scraps belong to the pasture around them. */
const SMALLEST = 1500;
/** Metres beyond the picture, so no outline ends at its edge. */
const BEYOND = 100;

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const land = estimateLandUse(await loadTerrain(HEIGHTS_FILE), await loadSoil(SOIL_FILE), data, COVERAGE);

const round = (rings: Position[][]) =>
    rings.map(ring => ring.map(([x, y]): Position => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]));
const sizeOf = ([outer = [], ...holes]: Position[][]) =>
    areaOf(outer) - holes.reduce((sum, hole) => sum + areaOf(hole), 0);

/** Where the herds stand, so no animal eats the shoots of a young plot. */
const animalsOf = (parts: readonly Part[]): Position[] =>
    parts
        .filter(({ kind }) => kind === 'herde')
        .flatMap(({ things }) => things.flatMap(thing => (isLine(thing) ? [] : [thing.at])));

const isNear = (ring: Position[], spots: readonly Position[]) =>
    ring.some(([x, y], index) => {
        const [ax, ay] = ring.at(index - 1) ?? [x, y];
        return spots.some(([east, north]) =>
            [0, 0.25, 0.5, 0.75].some(
                share => Math.hypot(ax + (x - ax) * share - east, ay + (y - ay) * share - north) < AWAY
            )
        );
    });

mkdirSync(`${DATA_DIR}/grounds`, { recursive: true });
for (const id of settlementIds(DATA_DIR)) {
    const { bounds, centre, farms } = loadSettlement(DATA_DIR, id);
    const parts = loadParts(DATA_DIR, id);
    const homes = parts.filter(
        part =>
            ['hof', 'pfarrhof', 'rittersitz'].includes(part.kind) &&
            farms.find(farm => farm.id === part.id)?.alone !== true
    );
    const hasSmithy = parts.some(({ id }) => id === 'schmiede');
    const tonnes = homes.reduce<number>(
        (sum, { kind, rank }) => sum + FIREWOOD[kind === 'rittersitz' ? kind : (rank ?? 'bauer')],
        hasSmithy ? CHARCOAL : 0
    );
    const far = farBounds(bounds);
    const area = {
        west: far.west - BEYOND,
        east: far.east + BEYOND,
        south: far.south - BEYOND,
        north: far.north + BEYOND,
    };
    const fields = loadFurlongs(DATA_DIR, id).map(({ corners }) => corners);
    const piecesOf = (use: 'wood' | 'meadow') =>
        outlinesOf(land, use, area, fields).filter(rings => sizeOf(rings) > SMALLEST);
    const awayFrom = ([outer = []]: Position[][]) =>
        Math.min(...outer.map(([x, y]) => Math.hypot(x - centre[0], y - centre[1])));

    // Wood is heavy, so the village cuts it as near as it can. A plot is what it burns in one year.
    const size = (tonnes / GROWTH / ROTATION) * 10_000;
    const woods = piecesOf('wood').toSorted((a, b) => awayFrom(a) - awayFrom(b));
    const plots: Position[][] = [];
    const high: Position[][][] = [];
    for (const rings of woods) {
        const [outer = [], ...holes] = rings;
        const count = Math.max(1, Math.round(sizeOf(rings) / size));
        const left = ROTATION - plots.length;
        if (left === 0 || holes.length > 0) high.push(rings);
        else {
            const all = plotsOf(outer, count).toSorted((a, b) => awayFrom([a]) - awayFrom([b]));
            plots.push(...all.slice(0, left));
            const rest = all.slice(left).map(ring => [ring]);
            high.push(...clipping.union(rest).map(piece => piece.map(open)));
        }
    }
    const animals = animalsOf(parts);
    const isSafe = (start: number) =>
        agesOf(plots.length, start).every((age, index) => age >= SAFE || !isNear(plots[index] ?? [], animals));
    const start = plots.findIndex((_, candidate) => isSafe(candidate));
    if (start === -1) throw new Error('a herd stands next to young shoots whatever the order');
    const ages = agesOf(plots.length, start);
    const grounds: Ground[] = [
        ...plots.map((ring, index): Ground => ({
            id: `schlag-${index + 1}`,
            use: 'niederwald',
            rings: round([ring]),
            age: ages[index] ?? 0,
        })),
        ...high.map((rings, index): Ground => ({ id: `hochwald-${index + 1}`, use: 'hochwald', rings: round(rings) })),
        ...piecesOf('meadow').map((rings, index): Ground => ({
            id: `wiese-${index + 1}`,
            use: 'wiese',
            rings: round(rings),
        })),
    ];
    writeFileSync(`${DATA_DIR}/grounds/${id}.json`, toText(grounds));
    const hectares = (rings: readonly Position[][][]) =>
        (rings.reduce((sum, one) => sum + sizeOf(one), 0) / 10_000).toFixed(1);
    process.stdout.write(
        `${id}: ${tonnes} t Holz im Jahr, ${plots.length} Schläge mit ${hectares(plots.map(ring => [ring]))} ha Niederwald, ${hectares(high)} ha Hochwald, beginnt bei ${start}\n`
    );
}
