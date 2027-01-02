import { mkdirSync, writeFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { loadSettlement } from '@urbarium/scene/load';
import sharp from 'sharp';

import { placeFarms } from '../src/farmsteads/place.ts';
import { drawPlan } from '../src/farmsteads/plan.ts';
import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from '../src/fingerprint.ts';
import { inside } from '../src/geometry.ts';
import { loadTerrain } from '../src/heights.ts';
import { estimateLandUse, sampler } from '../src/landuse.ts';
import { loadSoil } from '../src/soil-hints.ts';

import type { Plot, Settled } from '../src/farmsteads/place.ts';
import type { Bounds, Point } from '@urbarium/grid';

/** The corner of the first sheet with fine heights, woods and places of 1846. */
const AREA: Bounds = { west: 360_000, east: 365_000, south: 5_680_000, north: 5_682_520 };
/** Households that are missing in this corner, agreed with Bastian on 2027-01-02. */
const NEEDS = [
    { rank: 'grosser-bauer', count: 5, hectares: 20 },
    { rank: 'bauer', count: 14, hectares: 10 },
    { rank: 'koetter', count: 19, hectares: 2 },
] as const;
const HECTARES = { koetter: 2, bauer: 10, 'grosser-bauer': 20, fronhof: 45, pfarrhof: 10, rittersitz: 0 } as const;
/** Steeper ground is not ploughed. */
const STEEPEST = 0.15;
/** A hamlet takes the places of 1846 that lie this close to its point on the map. */
const HAMLET = 500;
const OUT = new URL('../download/', import.meta.url).pathname;

const isHere = ({ x, y }: Point) => x >= AREA.west && x < AREA.east && y > AREA.south && y <= AREA.north;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const data = loadDataset(DATA_DIR);
const terrain = await loadTerrain(HEIGHTS_FILE);
const soil = await loadSoil(SOIL_FILE);
const land = estimateLandUse(terrain, soil, data, COVERAGE);
const { gradient } = sampler(terrain);

const cells = land.uses.map((use, index) => ({
    use,
    x: land.west + ((index % land.columns) + 0.5) * land.cell,
    y: land.north - (Math.floor(index / land.columns) + 0.5) * land.cell,
}));
const slopeAt = (point: Point) => {
    const { x, y } = gradient(point);
    return Math.hypot(x, y);
};
const plots: Plot[] = cells
    .filter(cell => isHere(cell) && (cell.use === 'arable' || cell.use === 'pasture') && slopeAt(cell) < STEEPEST)
    .map(({ x, y }) => ({
        x,
        y,
        hectares: land.cell ** 2 / 10_000,
        effort: (soil(x, y, land.cell).poor + slopeAt({ x, y }) / STEEPEST) / 2,
    }));

let sites: Point[] = data.farms.map(([x, y]) => ({ x, y })).filter(isHere);
const duessel = loadSettlement(DATA_DIR, 'duessel');
const fields = duessel.zones.map(({ corners }) => corners.map(([x, y]) => ({ x, y })));
const settled: Settled[] = [];
for (const { id, place, houses } of data.settlements) {
    const spot = data.places.find(known => known.id === place);
    if (spot === undefined || !isHere({ x: spot.east, y: spot.north })) continue;
    const at = { x: spot.east, y: spot.north };
    if (id === 'duessel') {
        const alone = duessel.farms.find(farm => farm.alone);
        const own = houses.filter(house => house.id !== alone?.id);
        settled.push({
            id,
            ...at,
            hectares: own.reduce((sum, { rank }) => sum + HECTARES[rank.value], 0),
            owns: plot => fields.some(field => inside(plot, field)),
        });
        if (alone) settled.push({ id: alone.id, x: alone.at[0], y: alone.at[1], hectares: HECTARES[alone.rank] });
        sites = sites.filter(site => distance(site, at) > 300);
        continue;
    }
    for (const { id: house, rank } of houses) {
        const [nearest] = sites
            .filter(site => distance(site, at) < HAMLET)
            .toSorted((a, b) => distance(a, at) - distance(b, at));
        settled.push({ id: house, ...(nearest ?? at), hectares: HECTARES[rank.value] });
        sites = sites.filter(site => site !== nearest);
    }
}

const result = placeFarms(sites, plots, settled, NEEDS);
for (const { rank, count } of NEEDS) {
    const placed = result.farms.filter(farm => farm.rank === rank);
    const ways = placed.map(({ way }) => way);
    process.stdout.write(
        `${rank}: ${placed.length} von ${count}, im Mittel ${Math.round(ways.reduce((a, b) => a + b, 0) / ways.length)} m zum Acker, höchstens ${Math.round(Math.max(...ways))} m\n`
    );
}
const ploughed = result.owners.filter(owner => owner !== undefined).length * (land.cell ** 2 / 10_000);
process.stdout.write(
    `${Math.round(ploughed)} ha Acker, ${result.empty.length} Stellen von 1846 bleiben leer, ${settled.length} Einträge gab es schon\n`
);
for (const [owner, { id, hectares }] of settled.entries()) {
    const has = result.owners.filter(other => other === owner).length * (land.cell ** 2 / 10_000);
    if (has < hectares * 0.9) process.stdout.write(`${id}: nur ${Math.round(has)} von ${hectares} ha\n`);
}

mkdirSync(OUT, { recursive: true });
const svg = drawPlan({
    area: AREA,
    cells: cells.filter(isHere),
    cell: land.cell,
    plots,
    settled,
    result,
    lines: data.lines,
});
writeFileSync(`${OUT}hoefe.json`, `${JSON.stringify(result.farms, undefined, 2)}\n`);
await sharp(Buffer.from(svg)).png().toFile(`${OUT}hoefe.png`);
