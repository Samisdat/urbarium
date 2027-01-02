import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { loadSettlement } from '@urbarium/scene/load';

import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from '../fingerprint.ts';
import { inside } from '../geometry.ts';
import { loadTerrain } from '../heights.ts';
import { estimateLandUse, sampler } from '../landuse.ts';
import { loadSoil } from '../soil-hints.ts';

import type { Plot, Settled } from './place.ts';
import type { Dataset } from '@urbarium/data';
import type { Bounds, Point } from '@urbarium/grid';

/** The corner of the first sheet with fine heights, woods and places of 1846. */
export const AREA: Bounds = { west: 360_000, east: 365_000, south: 5_680_000, north: 5_682_520 };
const HECTARES = { koetter: 2, bauer: 10, 'grosser-bauer': 20, fronhof: 45, pfarrhof: 10, rittersitz: 0 } as const;
/** Steeper ground is not ploughed. */
const STEEPEST = 0.15;
/** A hamlet takes the places of 1846 that lie this close to its point on the map. */
const HAMLET = 500;

type HouseRank = Dataset['settlements'][number]['houses'][number]['rank']['value'];

/** A house in the corner. The village of Düssel counts as one and has no rank. */
interface Resident extends Settled {
    name: string;
    rank?: HouseRank;
}

export const isHere = ({ x, y }: Point) => x >= AREA.west && x < AREA.east && y > AREA.south && y <= AREA.north;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Land, places of 1846 and everybody who lives in the corner already. */
export async function loadCorner() {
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
    const settled: Resident[] = [];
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
                name: 'Düssel',
                ...at,
                hectares: own.reduce((sum, { rank }) => sum + HECTARES[rank.value], 0),
                owns: plot => fields.some(field => inside(plot, field)),
            });
            if (alone)
                settled.push({
                    id: alone.id,
                    name: alone.name,
                    rank: alone.rank,
                    x: alone.at[0],
                    y: alone.at[1],
                    hectares: HECTARES[alone.rank],
                });
            sites = sites.filter(site => distance(site, at) > 300);
            continue;
        }
        for (const { id: house, name, rank, at: own } of here) {
            const spotOfHouse = own === undefined ? at : { x: own[0], y: own[1] };
            if (spotOfHouse === undefined) continue;
            const [nearest] =
                own === undefined
                    ? sites
                          .filter(site => distance(site, spotOfHouse) < HAMLET)
                          .toSorted((a, b) => distance(a, spotOfHouse) - distance(b, spotOfHouse))
                    : [];
            settled.push({
                id: house,
                name,
                rank: rank.value,
                ...(nearest ?? spotOfHouse),
                hectares: HECTARES[rank.value],
            });
            sites = sites.filter(site => site !== nearest);
        }
    }
    return { data, terrain, land, cells: cells.filter(isHere), plots, sites, settled, ranks };
}
