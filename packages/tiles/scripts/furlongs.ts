import { mkdirSync, writeFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { areaOf, isBox, isLine, isRound, toText } from '@urbarium/scene';
import { loadParts, loadSettlement, settlementIds } from '@urbarium/scene/load';

import { FAR, farBounds } from '../src/aerial/files.ts';
import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from '../src/fingerprint.ts';
import { deal } from '../src/furlongs/deal.ts';
import { fencesOf } from '../src/furlongs/fence.ts';
import { bandsOf, ploughland, without } from '../src/furlongs/ground.ts';
import { divide } from '../src/furlongs/split.ts';
import { statesOf } from '../src/furlongs/state.ts';
import { loadTerrain } from '../src/heights.ts';
import { estimateLandUse, sampler } from '../src/landuse.ts';
import { loadSoil } from '../src/soil-hints.ts';

import type { Holder } from '../src/furlongs/deal.ts';
import type { Bundle } from '../src/furlongs/split.ts';
import type { Furlong, Part, Position } from '@urbarium/scene';

/** Metres of grass between a way and the field, and between a brook and the field. */
const VERGE = 3;
const MEADOW = 28;
/** Metres around a house that stay free. */
const VILLAGE = 22;
/** The part of the scene that this script writes. */
const FENCE = 'zaun-am-korn';
const FIELDS = ['winterfeld', 'sommerfeld', 'brache'] as const;

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const terrain = await loadTerrain(HEIGHTS_FILE);
const land = estimateLandUse(terrain, await loadSoil(SOIL_FILE), data, COVERAGE);
const { gradient } = sampler(terrain);
const round = (value: number) => Math.round(value * 10) / 10;

/** Direction of the contour line in the middle of a piece, and how steep it is there. */
function slope(ring: Position[]) {
    const x = ring.reduce((sum, [east]) => sum + east, 0) / ring.length;
    const y = ring.reduce((sum, [, north]) => sum + north, 0) / ring.length;
    const { x: dx, y: dy } = gradient({ x, y });
    return { angle: (Math.atan2(dx, -dy) * 180) / Math.PI, steep: Math.hypot(dx, dy) };
}

const square = ([x, y]: Position, reach: number): Position[] => [
    [x - reach, y - reach],
    [x + reach, y - reach],
    [x + reach, y + reach],
    [x - reach, y + reach],
];

/** Ways with their verge, meadows along brooks, houses and gardens. */
function takenBy(parts: readonly Part[]): Position[][] {
    const things = parts.flatMap(part => part.things);
    const lines = things.filter(isLine);
    const ways = lines.filter(({ kind }) => kind === 'weg' || kind === 'zugang');
    const waters = lines.filter(({ kind }) => kind === 'bach' || kind === 'fluss');
    const roads = data.lines.filter(({ kind }) => kind !== 'bach' && kind !== 'fluss');
    const streams = data.lines.filter(({ kind }) => kind === 'bach' || kind === 'fluss');
    const homes = parts
        .filter(({ kind }) => kind !== 'umgebung' && kind !== 'herde')
        .flatMap(part => part.things.filter(thing => isBox(thing) || isRound(thing)))
        .flatMap(thing => (isLine(thing) ? [] : [square(thing.at, VILLAGE)]));
    return [
        ...ways.flatMap(({ line, width }) => bandsOf(line, width / 2 + VERGE)),
        ...waters.flatMap(({ line }) => bandsOf(line, MEADOW)),
        ...roads.flatMap(({ points }) => bandsOf(points, 2 + VERGE)),
        ...streams.flatMap(({ points }) => bandsOf(points, MEADOW)),
        ...homes,
    ];
}

const near = (rings: readonly Position[][], [x, y]: Position, reach: number) =>
    rings.filter(ring => ring.some(([east, north]) => Math.hypot(east - x, north - y) < reach));

const toFurlong = (
    id: string,
    field: Furlong['field'],
    { corners, angle, strips }: Bundle,
    seed: number,
    owners?: string[]
): Furlong => ({
    id,
    field,
    corners: corners.map(([x, y]): Position => [round(x), round(y)]),
    angle: round(angle),
    strips,
    ...(owners !== undefined && { owners }),
    states: statesOf(field, strips, seed, owners !== undefined),
});

mkdirSync(`${DATA_DIR}/furlongs`, { recursive: true });
for (const id of settlementIds(DATA_DIR)) {
    const { zones, farms, centre, bounds } = loadSettlement(DATA_DIR, id);
    const parts = loadParts(DATA_DIR, id).filter(part => part.id !== FENCE);
    const taken = near(takenBy(parts), centre, FAR.reach * 1.6);
    // A farm across the river or far outside works its own land.
    const holders: Holder[] = parts.flatMap(part =>
        part.kind === 'umgebung' ||
        part.kind === 'kirche' ||
        part.kind === 'gewerbe' ||
        part.kind === 'herde' ||
        // Knights live on a fief elsewhere (step 20).
        part.kind === 'rittersitz' ||
        farms.find(farm => farm.id === part.id)?.alone === true
            ? []
            : [{ id: part.id, rank: part.rank ?? 'bauer' }]
    );
    const common = FIELDS.flatMap((field, seed) => {
        const bundles = zones
            .filter(zone => zone.field === field)
            .flatMap(zone => without(zone.corners, taken).flatMap(ring => divide(ring, slope)));
        const owners = deal(bundles, holders, seed);
        return bundles.map((bundle, index) =>
            toFurlong(`${field}-${index + 1}`, field, bundle, index * 3 + seed, owners[index])
        );
    });
    const reserved = [...taken, ...zones.map(({ corners }) => corners)];
    const own = ploughland(land, farBounds(bounds))
        .flatMap(ring => without(ring, reserved).flatMap(piece => divide(piece, slope)))
        // Neighbouring blocks bear different things, and all three kinds are equally common.
        .map((bundle, index) => toFurlong(`eigen-${index + 1}`, FIELDS[(index * 2) % 3] ?? 'brache', bundle, index));
    writeFileSync(`${DATA_DIR}/furlongs/${id}.json`, toText([...common, ...own]));
    const ways = parts.flatMap(({ things }) => things.filter(isLine)).filter(({ kind }) => kind === 'weg');
    const corn = [common, own].flatMap(list =>
        fencesOf(
            list.filter(({ field }) => field === 'sommerfeld'),
            ways,
            bounds
        )
    );
    const fence: Part = {
        id: FENCE,
        name: 'Zaun am stehenden Korn',
        kind: 'umgebung',
        by: 'los',
        reason: 'Stehendes Korn wurde gegen das Vieh umzäunt. Wo der Zaun lief, folgt aus der Lage der Felder.',
        things: corn.map((thing, index) => ({ ...thing, id: `zaun-${index + 1}` })),
    };
    writeFileSync(`${DATA_DIR}/scenes/${id}/${FENCE}.json`, toText(fence));
    const hectares = (list: readonly Furlong[]) =>
        (list.reduce((sum, { corners }) => sum + areaOf(corners), 0) / 10_000).toFixed(1);
    const each = FIELDS.map(field => `${field} ${hectares(common.filter(furlong => furlong.field === field))} ha`);
    process.stdout.write(
        `${id}: ${common.length} Bündel im Dorf (${each.join(', ')}), ${own.length} außerhalb (${hectares(own)} ha)\n`
    );
}
