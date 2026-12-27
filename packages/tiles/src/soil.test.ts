import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gunzipSync } from 'node:zlib';

import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ringsOf } from './geopackage.ts';
import { cutSoil } from './soil.ts';

import type { Point, Ring } from './geopackage.ts';

let folder = '';
beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'urbarium-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

const uint = (value: number) => {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32LE(value);
    return bytes;
};
const numbers = (values: readonly number[]) => {
    const bytes = Buffer.alloc(values.length * 8);
    for (const [index, value] of values.entries()) bytes.writeDoubleLE(value, index * 8);
    return bytes;
};
/** A multipolygon with heights and a bounding box, the most a GeoPackage usually puts into a geometry. */
const geometry = (polygons: readonly Ring[][]) =>
    Buffer.concat([
        Buffer.from([0x47, 0x50, 0, 0b11]),
        uint(25_832),
        numbers([0, 0, 0, 0]),
        Buffer.from([1]),
        uint(1006),
        uint(polygons.length),
        ...polygons.flatMap(rings => [
            Buffer.from([1]),
            uint(1003),
            uint(rings.length),
            ...rings.flatMap(ring => [uint(ring.length), numbers(ring.flatMap(([x, y]) => [x, y, 7]))]),
        ]),
    ]);
const box = (west: number, south: number, east: number, north: number): Point[] => [
    [west, south],
    [east, south],
    [east, north],
    [west, north],
    [west, south],
];

const AREA = { west: 1000, east: 1100, south: 2000, north: 2100 };

function soilMap(srs = 25_832): string {
    const file = join(folder, 'boden.gpkg');
    const database = new DatabaseSync(file);
    database.exec(`
        CREATE TABLE gpkg_contents (table_name TEXT, data_type TEXT);
        CREATE TABLE gpkg_geometry_columns (table_name TEXT, column_name TEXT, geometry_type_name TEXT, srs_id INTEGER);
        CREATE TABLE BK50 (fid INTEGER, SHAPE BLOB, Bodentyp TEXT);
        CREATE TABLE Schluessel (Kürzel TEXT, Klartext TEXT);
        INSERT INTO gpkg_contents VALUES ('BK50', 'features'), ('Schluessel', 'attributes');
        INSERT INTO gpkg_geometry_columns VALUES ('BK50', 'SHAPE', 'GEOMETRY', ${srs});
        INSERT INTO Schluessel VALUES ('L', 'Parabraunerde');
    `);
    const insert = database.prepare('INSERT INTO BK50 VALUES (?, ?, ?)');
    insert.run(1, geometry([[box(5000, 5000, 6000, 6000)]]), 'weit weg');
    insert.run(2, geometry([[box(900, 2000, 1100, 2100), box(1025, 2025, 1075, 2050)]]), 'Parabraunerde');
    insert.run(3, geometry([[box(1025, 2025, 1050, 2050)], [box(1050, 2025, 1060, 2050)]]), 'Gley');
    database.close();
    return file;
}

describe('ringsOf', () => {
    it('reads rings and drops the heights', () => {
        expect(ringsOf(geometry([[box(1, 2, 3, 4)]]))).toEqual([box(1, 2, 3, 4)]);
    });

    it('reads a multisurface whose ring is a line and an arc', () => {
        const part = (kind: number, count: number) => [Buffer.from([1]), uint(kind), uint(count)];
        const shape = Buffer.concat([
            Buffer.from([0x47, 0x50, 0, 1]),
            uint(25_832),
            ...[...part(12, 1), ...part(10, 1), ...part(9, 2)],
            ...[...part(2, 2), numbers([0, 0, 4, 0])],
            ...[...part(8, 3), numbers([4, 0, 2, 2, 0, 0])],
        ]);
        expect(ringsOf(shape)).toEqual([
            [
                [0, 0],
                [4, 0],
                [4, 0],
                [2, 2],
                [0, 0],
            ],
        ]);
    });

    it('refuses shapes it cannot read', () => {
        const line = geometry([]);
        line.writeUInt32LE(1, 41);
        expect(() => ringsOf(line)).toThrow('Art 1');
        expect(() => ringsOf(Buffer.alloc(20))).toThrow('Keine Geometrie');
    });
});

describe('cutSoil', () => {
    it('numbers the cells by area, north on top, and leaves holes empty', async () => {
        await cutSoil(soilMap(), folder, AREA);
        const { data } = await sharp(join(folder, 'BK50.png'))
            .toColourspace('grey16')
            .raw({ depth: 'ushort' })
            .toBuffer({ resolveWithObject: true });
        const cells = [...new Uint16Array(data.buffer, data.byteOffset, data.byteLength / 2)];
        // The second part of the third area ends before the centre of its cell, so that cell stays empty.
        expect(cells).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 1, 1, 1, 1, 1]);
    });

    it('keeps what the areas in the square say, in the order of their numbers', async () => {
        await cutSoil(soilMap(), folder, AREA);
        const areas: unknown = JSON.parse(gunzipSync(readFileSync(join(folder, 'BK50.json.gz'))).toString('utf8'));
        expect(areas).toEqual([
            { fid: 2, Bodentyp: 'Parabraunerde' },
            { fid: 3, Bodentyp: 'Gley' },
        ]);
    });

    it('describes every table', async () => {
        const report = await cutSoil(soilMap(), folder, AREA);
        expect(report).toContain('== BK50 (features, 3 Zeilen)');
        expect(report).toContain('2 Flächen im Quadrat, 6.3 % ohne Fläche');
        expect(report).toContain('Beispiel: {"Kürzel":"L","Klartext":"Parabraunerde"}');
        expect(readFileSync(join(folder, 'bericht.txt'), 'utf8')).toBe(report);
    });

    it('leaves out other coordinate systems', async () => {
        expect(await cutSoil(soilMap(4326), folder, AREA)).toContain('Koordinatensystem 4326');
    });

    it('goes on after tables with too many areas or broken shapes', async () => {
        const file = soilMap();
        const database = new DatabaseSync(file);
        database.exec(`
            CREATE TABLE A_kaputt (SHAPE BLOB);
            CREATE TABLE B_zu_viele (SHAPE BLOB);
            INSERT INTO gpkg_contents VALUES ('A_kaputt', 'features'), ('B_zu_viele', 'features');
            INSERT INTO gpkg_geometry_columns VALUES
                ('A_kaputt', 'SHAPE', 'POLYGON', 25832), ('B_zu_viele', 'SHAPE', 'POLYGON', 25832);
            INSERT INTO A_kaputt VALUES (zeroblob(20));
        `);
        database
            .prepare(
                `WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 65536)
                 INSERT INTO B_zu_viele SELECT ? FROM n`
            )
            .run(geometry([[box(1000, 2000, 1025, 2025)]]));
        database.close();

        const report = await cutSoil(file, folder, AREA);
        expect(report).toContain('Nicht gelesen: 1 × Keine Geometrie eines GeoPackage');
        expect(report).toContain('Übersprungen: mehr als 65535 Flächen im Quadrat');
        expect(report).toContain('2 Flächen im Quadrat');
        expect(existsSync(join(folder, 'B_zu_viele.png'))).toBe(false);
    });
});
