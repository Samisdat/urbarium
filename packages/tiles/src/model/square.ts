import { readFileSync } from 'node:fs';

import { DATA_DIR } from '../fingerprint.ts';

/** Metres along one side of a sheet. */
const SHEET = 10_000;
const SQUARE_KILOMETRE = 1_000_000;

/** The large target square, twice as long on each side as the one that is drawn so far. */
const TARGET = { west: 287_000, east: 407_000, south: 5_612_000, north: 5_732_000 } as const;

export type Settlement = 'country' | 'small' | 'medium' | 'cologne';
export const SETTLEMENTS: readonly Settlement[] = ['country', 'small', 'medium', 'cologne'];

interface Landscapes {
    landscapes: { code: string; name: string; density: number }[];
    west: number;
    north: number;
    rows: string[];
}

interface Town {
    name: string;
    east: number;
    north: number;
    residents: number;
}

export interface Sheet {
    /** East and north of the south-west corner in kilometres, for example 360-5680. */
    id: string;
    landscape: string;
    /** Part of the sheet that lies in the target square, in square kilometres. */
    area: number;
    towns: string[];
    residents: Record<Settlement, number>;
}

export const readModel = <T>(name: string): T =>
    JSON.parse(readFileSync(`${DATA_DIR}/model/${name}.json`, 'utf8')) as T;

const overlap = (from: number, low: number, high: number) =>
    Math.max(0, Math.min(from + SHEET, high) - Math.max(from, low));

const sheetId = (east: number, north: number) =>
    `${Math.floor(east / SHEET) * (SHEET / 1000)}-${Math.floor(north / SHEET) * (SHEET / 1000)}`;

/** Towns of 3,000 people and more had crafts that smaller ones lacked. Cologne stands alone. */
function settlementOf(residents: number): Settlement {
    if (residents >= 40_000) return 'cologne';
    return residents >= 3000 ? 'medium' : 'small';
}

/** Every sheet of the target square with the people that the assumptions in data/model put there. */
export function loadSheets(): Sheet[] {
    const { landscapes, west, north, rows } = readModel<Landscapes>('landschaften');
    const density = new Map(landscapes.map(landscape => [landscape.code, landscape.density]));
    const sheets = rows.flatMap((row, line) =>
        row.split('').map((code, column): Sheet => {
            const left = west + column * SHEET;
            const bottom = north - (line + 1) * SHEET;
            const area =
                (overlap(left, TARGET.west, TARGET.east) * overlap(bottom, TARGET.south, TARGET.north)) /
                SQUARE_KILOMETRE;
            const people = density.get(code);
            if (people === undefined) throw new Error(`Unbekannte Landschaft ${code}`);
            return {
                id: sheetId(left, bottom),
                landscape: code,
                area,
                towns: [],
                residents: { country: area * people, small: 0, medium: 0, cologne: 0 },
            };
        })
    );
    const byId = new Map(sheets.map(sheet => [sheet.id, sheet]));
    for (const town of readModel<{ towns: Town[] }>('staedte').towns) {
        const sheet = byId.get(sheetId(town.east, town.north));
        if (sheet === undefined) throw new Error(`${town.name} liegt außerhalb des Quadrats`);
        sheet.towns.push(town.name);
        sheet.residents[settlementOf(town.residents)] += town.residents;
    }
    return sheets;
}

export const residentsOf = ({ residents }: Sheet) =>
    SETTLEMENTS.reduce((sum, settlement) => sum + residents[settlement], 0);
