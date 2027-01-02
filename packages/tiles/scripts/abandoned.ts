import { existsSync, writeFileSync } from 'node:fs';

import { isLine } from '@urbarium/scene';
import { loadFurlongs, loadParts } from '@urbarium/scene/load';

import { drawn, likeness, resettle, SAME } from '../src/farmsteads/abandoned.ts';
import { isHere, loadCorner } from '../src/farmsteads/corner.ts';
import { hamletsOf, landmarksOf, settlementText, wordFor } from '../src/farmsteads/hamlet.ts';
import { nameFor, slug } from '../src/farmsteads/name.ts';
import { DATA_DIR } from '../src/fingerprint.ts';
import { inside, toLines, toPoints as distanceTo } from '../src/geometry.ts';
import { sampler } from '../src/landuse.ts';

import type { Rank } from '../src/farmsteads/place.ts';
import type { Point } from '@urbarium/grid';
import type { Position } from '@urbarium/scene';

/** Households of each rank that lived where nobody lived in 1846: 7 of 38, agreed with Bastian on 2027-01-02. */
const GONE = { 'grosser-bauer': 1, bauer: 3, koetter: 3 } as const;
const SEED = 1303;
/** Metres to a way or a brook, so that there is room for the yard of a large farm. */
const CLEAR = 35;
/** Steeper ground has no room for a yard. */
const LEVEL = 0.13;

const isWriting = process.argv[2] === 'schreiben';
const { data, terrain, cells, plots, settled } = await loadCorner();
const { at, gradient } = sampler(terrain);

const houses = data.settlements.flatMap(settlement => settlement.houses);
if (houses.some(({ placed }) => placed !== undefined)) {
    process.stdout.write('Die Höfe sind schon ausgelost, hier ist nichts zu tun.\n');
    process.exit();
}
const toPoints = (line: readonly Position[]): Point[] => line.map(([x, y]) => ({ x, y }));
const linesOf = (...kinds: string[]) =>
    data.lines.filter(({ kind }) => kinds.includes(kind)).map(({ points }) => toPoints(points));
const brooks = linesOf('bach', 'fluss');
const ways = [
    ...linesOf('strasse', 'weg'),
    ...loadParts(DATA_DIR, 'duessel')
        .flatMap(({ things }) => things)
        .filter(isLine)
        .flatMap(({ kind, line }) => (kind === 'weg' ? [toPoints(line)] : [])),
];
const strips = ['duessel', 'schoeller']
    .flatMap(id => loadFurlongs(DATA_DIR, id))
    .flatMap(({ owners, corners }) => (owners === undefined ? [] : [toPoints(corners)]));
const sites = data.farms.map(([x, y]) => ({ x, y }));
/** Metres above or below the ground around. Farms of 1846 stand in hollows a little more often. */
const rise = ({ x, y }: Point) => {
    const ring = Array.from({ length: 16 }, (_, step) => (step * Math.PI) / 8);
    const mean = ring.reduce((sum, turn) => sum + at(x + 150 * Math.cos(turn), y + 150 * Math.sin(turn)), 0) / 16;
    return at(x, y) - mean;
};
const weigh = likeness(sites.filter(isHere), cells, [
    { at: point => toLines(point, brooks), bounds: [25, 60, 120, 200, 300, 450] },
    { at: rise, bounds: [-4, -2, -0.5, 0.5, 2] },
]);
const free = plots.filter(plot => {
    const { x, y } = gradient(plot);
    return (
        Math.hypot(x, y) < LEVEL &&
        distanceTo(plot, sites) > SAME &&
        toLines(plot, [...brooks, ...ways]) > CLEAR &&
        !strips.some(strip => inside(plot, strip))
    );
});
// The mill needs its brook.
const ruled = new Set(
    houses.flatMap(({ id, rank, craft }) => (rank.basis === 'regel' && craft === undefined ? [id] : []))
);
const leaving = drawn(
    settled.filter(({ id }) => ruled.has(id)),
    GONE,
    SEED
);
const moved = resettle(settled, leaving, free, weigh, SEED).filter(({ id }) => leaving.some(house => house.id === id));
for (const { id, rank = '', x, y } of moved) process.stdout.write(`${id} (${rank}) nach ${x}, ${y}\n`);

const taken = new Set(data.settlements.map(({ name }) => name));
for (const hamlet of hamletsOf(moved)) {
    const farms = hamlet.map(({ x, y, rank }) => ({ x, y, rank: rank as Rank }));
    const name = nameFor(wordFor(farms), landmarksOf(farms, data), taken);
    taken.add(name);
    const file = `${DATA_DIR}/settlements/${slug(name)}.md`;
    if (existsSync(file)) throw new Error(`${file} gibt es schon`);
    if (isWriting) writeFileSync(file, settlementText(name, farms, `aufgegebene-hoefe-${SEED}`));
    process.stdout.write(`${name}: ${farms.map(({ rank }) => rank).join(', ')}\n`);
}
process.stdout.write(
    isWriting
        ? 'Geschrieben. Die alten Einträge der verlegten Höfe bitte von Hand löschen.\n'
        : 'Nichts geschrieben. Mit „schreiben“ kommen sie in data/settlements.\n'
);
