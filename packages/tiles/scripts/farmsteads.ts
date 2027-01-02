import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { loadSettlement } from '@urbarium/scene/load';
import sharp from 'sharp';

import { clearOf, hamletsOf, landmarksOf, settlementText, wordFor } from '../src/farmsteads/hamlet.ts';
import { nameFor, slug } from '../src/farmsteads/name.ts';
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
/** Households of each rank in this corner, agreed with Bastian on 2027-01-02. What exists already counts. */
const WANTED = [
    { rank: 'grosser-bauer', count: 6, hectares: 20 },
    { rank: 'bauer', count: 22, hectares: 10 },
    { rank: 'koetter', count: 24, hectares: 2 },
] as const;
const HECTARES = { koetter: 2, bauer: 10, 'grosser-bauer': 20, fronhof: 45, pfarrhof: 10, rittersitz: 0 } as const;
/** Steeper ground is not ploughed. */
const STEEPEST = 0.15;
/** A hamlet takes the places of 1846 that lie this close to its point on the map. */
const HAMLET = 500;
const OUT = new URL('../download/', import.meta.url).pathname;

/** What is written stays, so a second run only adds what is still missing (ADR 0038). */
const isWriting = process.argv[2] === 'schreiben';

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
const ranks: string[] = [];
for (const { id, place, houses } of data.settlements) {
    const spot = data.places.find(known => known.id === place);
    const at = spot && { x: spot.east, y: spot.north };
    const here = houses.filter(house => {
        const own = house.at === undefined ? at : { x: house.at[0], y: house.at[1] };
        return own !== undefined && isHere(own);
    });
    ranks.push(...here.map(({ rank }) => rank.value));
    if (id === 'duessel' && at) {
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
    for (const { id: house, rank, at: own } of here) {
        const spotOfHouse = own === undefined ? at : { x: own[0], y: own[1] };
        if (spotOfHouse === undefined) continue;
        const [nearest] =
            own === undefined
                ? sites
                      .filter(site => distance(site, spotOfHouse) < HAMLET)
                      .toSorted((a, b) => distance(a, spotOfHouse) - distance(b, spotOfHouse))
                : [];
        settled.push({ id: house, ...(nearest ?? spotOfHouse), hectares: HECTARES[rank.value] });
        sites = sites.filter(site => site !== nearest);
    }
}

const needs = WANTED.map(({ rank, count, hectares }) => ({
    rank,
    hectares,
    count: Math.max(0, count - ranks.filter(known => known === rank).length),
}));
const result = placeFarms(sites, plots, settled, needs);
const size = land.cell ** 2 / 10_000;
const areaOf = (owner: number) => result.owners.filter(other => other === owner).length * size;
for (const { rank, count } of needs) {
    const ways = result.farms.filter(farm => farm.rank === rank).map(({ way }) => Math.round(way));
    process.stdout.write(
        `${rank}: ${ways.length} von ${count} gesetzt, höchstens ${Math.max(0, ...ways)} m zum Acker\n`
    );
}
for (const [owner, { id, hectares }] of settled.entries()) {
    const has = areaOf(owner);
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
await sharp(Buffer.from(svg)).png().toFile(`${OUT}hoefe.png`);

const ways = data.lines.map(({ points }) => points.map(([x, y]) => ({ x, y })));
const taken = new Set(data.settlements.map(({ name }) => name));
for (const hamlet of hamletsOf(result.farms)) {
    const farms = hamlet.map(farm => ({ ...farm, ...clearOf(farm, ways) }));
    const name = nameFor(wordFor(farms), landmarksOf(farms, data), taken);
    taken.add(name);
    const file = `${DATA_DIR}/settlements/${slug(name)}.md`;
    if (existsSync(file)) throw new Error(`${file} gibt es schon`);
    if (isWriting) writeFileSync(file, settlementText(name, farms));
    process.stdout.write(`${name}: ${farms.map(({ rank }) => rank).join(', ')}\n`);
}
if (!isWriting)
    process.stdout.write('Nichts geschrieben, nur gezeichnet. Mit „schreiben“ kommen sie in data/settlements.\n');
