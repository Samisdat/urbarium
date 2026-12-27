import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gunzipSync, gzipSync } from 'node:zlib';

import sharp from 'sharp';

import { ringsOf } from './geopackage.ts';
import { SOIL_CELL } from './soil-cell.ts';

import type { Ring } from './geopackage.ts';
import type { Bounds } from '@urbarium/grid';
import type { SQLOutputValue } from 'node:sqlite';

export const SOIL_URL =
    'https://www.opengeodata.nrw.de/produkte/geologie/boden/BK/ISBK50/ISBK50_EPSG25832_GeoPackage.zip';

const ETRS89_UTM32 = 25_832;
/** The picture has 16 bit per cell and 0 is kept for cells without soil. */
const MOST_AREAS = 65_535;
const EXAMPLES = 3;

type Row = Record<string, SQLOutputValue>;

interface Raster {
    columns: number;
    rows: number;
    cells: Uint16Array;
}

const quoted = (name: string): string => `"${name.replaceAll('"', '""')}"`;
const textOf = (value: SQLOutputValue | undefined): string => (typeof value === 'string' ? value : '');

/** Binary values say nothing in a table. */
const readable = (row: Row, geometry: string): Row =>
    Object.fromEntries(
        Object.entries(row).filter(([name, value]) => name !== geometry && !(value instanceof Uint8Array))
    );

/** Writes `value` into every cell whose centre lies inside the rings. Returns whether there was one. */
function fill(raster: Raster, rings: readonly Ring[], value: number, area: Bounds, cell: number): boolean {
    const crossings = new Map<number, number[]>();
    for (const ring of rings) {
        for (const [index, [east, north]] of ring.entries()) {
            const [nextEast, nextNorth] = ring[(index + 1) % ring.length] ?? [east, north];
            if (north === nextNorth) continue;
            const top = (area.north - Math.max(north, nextNorth)) / cell - 0.5;
            const bottom = (area.north - Math.min(north, nextNorth)) / cell - 0.5;
            // A row on the upper end counts and one on the lower does not, so a corner is never counted twice.
            for (let row = Math.max(0, Math.ceil(top)); row < bottom && row < raster.rows; row += 1) {
                const y = area.north - (row + 0.5) * cell;
                const x = east + ((y - north) / (nextNorth - north)) * (nextEast - east);
                const inRow = crossings.get(row);
                if (inRow === undefined) crossings.set(row, [x]);
                else inRow.push(x);
            }
        }
    }
    let isHit = false;
    for (const [row, eastings] of crossings) {
        eastings.sort((a, b) => a - b);
        for (let index = 0; index + 1 < eastings.length; index += 2) {
            const from = Math.max(0, Math.ceil(((eastings[index] ?? 0) - area.west) / cell - 0.5));
            const to = Math.min(raster.columns, Math.ceil(((eastings[index + 1] ?? 0) - area.west) / cell - 0.5));
            if (from >= to) continue;
            raster.cells.fill(value, row * raster.columns + from, row * raster.columns + to);
            isHit = true;
        }
    }
    return isHit;
}

/** One picture whose cells hold the number of their area, and one table: number n is row n - 1. */
async function writeAreas(database: DatabaseSync, table: Row, folder: string, area: Bounds): Promise<string> {
    const name = textOf(table['table_name']);
    const geometry = textOf(table['column_name']);
    if (table['srs_id'] !== ETRS89_UTM32) {
        return `Übersprungen: Koordinatensystem ${String(table['srs_id'])} statt ${ETRS89_UTM32}`;
    }
    const columns = Math.round((area.east - area.west) / SOIL_CELL);
    const rows = Math.round((area.north - area.south) / SOIL_CELL);
    const raster: Raster = { columns, rows, cells: new Uint16Array(columns * rows) };
    const areas: Row[] = [];
    /** Shapes that could not be read, counted by reason. They may lie outside the square. */
    const unread = new Map<string, number>();
    for (const row of database.prepare(`SELECT * FROM ${quoted(name)}`).iterate()) {
        const blob = row[geometry];
        if (!(blob instanceof Uint8Array)) continue;
        let rings: Ring[] = [];
        try {
            rings = ringsOf(blob);
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            unread.set(reason, (unread.get(reason) ?? 0) + 1);
        }
        if (!fill(raster, rings, areas.length + 1, area, SOIL_CELL)) continue;
        areas.push(readable(row, geometry));
        if (areas.length > MOST_AREAS) return `Übersprungen: mehr als ${MOST_AREAS} Flächen im Quadrat`;
    }
    const failures = [...unread].map(([reason, count]) => `\nNicht gelesen: ${count} × ${reason}`).join('');
    if (areas.length === 0) return `Keine Fläche im Quadrat${failures}`;

    const picture = await sharp(raster.cells, { raw: { width: columns, height: rows, channels: 1 } })
        .toColourspace('grey16')
        .png({ compressionLevel: 9 })
        .toBuffer();
    writeFileSync(join(folder, `${name}.png`), picture);
    writeFileSync(join(folder, `${name}.json.gz`), gzipSync(JSON.stringify(areas)));
    const empty = raster.cells.reduce((sum, value) => sum + (value === 0 ? 1 : 0), 0);
    return `${areas.length} Flächen im Quadrat, ${((100 * empty) / raster.cells.length).toFixed(1)} % ohne Fläche${failures}`;
}

/**
 * Cuts the square out of the soil map. The columns are not chosen here: everything the areas say is kept, and
 * `bericht.txt` describes all tables, so that the choice can be made without the big file.
 */
export async function cutSoil(file: string, folder: string, area: Bounds): Promise<string> {
    mkdirSync(folder, { recursive: true });
    const database = new DatabaseSync(file, { readOnly: true });
    try {
        const shapes = database.prepare('SELECT table_name, column_name, srs_id FROM gpkg_geometry_columns').all();
        const tables = database.prepare('SELECT table_name, data_type FROM gpkg_contents ORDER BY table_name').all();
        const report: string[] = [];
        for (const table of tables) {
            const name = textOf(table['table_name']);
            const shape = shapes.find(entry => entry['table_name'] === name);
            const count = database.prepare(`SELECT count(*) AS count FROM ${quoted(name)}`).get()?.['count'];
            report.push(`== ${name} (${textOf(table['data_type'])}, ${String(count)} Zeilen)`);
            for (const column of database.prepare(`PRAGMA table_info(${quoted(name)})`).all()) {
                report.push(`${textOf(column['name'])}: ${textOf(column['type'])}`);
            }
            for (const row of database.prepare(`SELECT * FROM ${quoted(name)} LIMIT ${EXAMPLES}`).all()) {
                report.push(`Beispiel: ${JSON.stringify(readable(row, textOf(shape?.['column_name'])))}`);
            }
            if (shape !== undefined) {
                report.push(await writeAreas(database, shape, folder, area));
            }
            report.push('');
        }
        const text = report.join('\n');
        writeFileSync(join(folder, 'bericht.txt'), text);
        return text;
    } finally {
        database.close();
    }
}

const byte = (value: unknown): number => (typeof value === 'number' && value > 0 && value < 256 ? value : 0);

/** Soils that brooks, floods and groundwater made. A Pseudogley is wet from rain and says nothing about brooks. */
const isValleyFloor = (kind: string): boolean =>
    ['gley', 'vega', 'aue', 'niedermoor'].some(word => kind.toLowerCase().replaceAll('pseudogley', '').includes(word));

/**
 * Turns the cut-out soil map into two small pictures. The land use reads rating, step of the groundwater and step of
 * the waterlogging as red, green and blue. The brooks read where valley floors are.
 */
export async function packSoil(folder: string): Promise<{ soil: Buffer; valleys: Buffer }> {
    const areas = JSON.parse(gunzipSync(readFileSync(join(folder, 'BK50.json.gz'))).toString('utf8')) as Row[];
    const { data, info } = await sharp(join(folder, 'BK50.png'))
        .toColourspace('grey16')
        .raw({ depth: 'ushort' })
        .toBuffer({ resolveWithObject: true });
    const numbers = new Uint16Array(data.buffer, data.byteOffset, data.byteLength / 2);
    const cells = new Uint8Array(numbers.length * 3);
    const floors = Uint8Array.from(numbers, number =>
        isValleyFloor(textOf(areas[number - 1]?.['TYP_TEXT'])) ? 255 : 0
    );
    for (const [cell, number] of numbers.entries()) {
        const area = areas[number - 1];
        cells.set([byte(area?.['BWZ_M']), byte(area?.['GW_STUFE']), byte(area?.['SW_STUFE'])], cell * 3);
    }
    const { width, height } = info;
    return {
        soil: await sharp(cells, { raw: { width, height, channels: 3 } })
            .png({ compressionLevel: 9, palette: false })
            .toBuffer(),
        valleys: await sharp(floors, { raw: { width, height, channels: 1 } })
            .toColourspace('b-w')
            .png({ compressionLevel: 9, palette: true, colours: 2 })
            .toBuffer(),
    };
}
