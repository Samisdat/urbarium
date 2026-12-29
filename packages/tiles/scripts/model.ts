import { writeFileSync } from 'node:fs';

import { estimateProfessions } from '../src/model/professions.ts';
import { loadSheets, residentsOf } from '../src/model/square.ts';
import { LANDSCAPES_FILE, PEOPLE_FILE, summarise } from '../src/model/summary.ts';

/** Fewer than this many expected people are left out of the list of a sheet. */
const HARDLY_ANYONE = 0.3;

const print = (text: string) => process.stdout.write(`${text}\n`);

function printSheet(id: string) {
    const sheets = loadSheets();
    const index = sheets.findIndex(sheet => sheet.id === id);
    const sheet = sheets[index];
    if (sheet === undefined) throw new Error(`Kein Blatt ${id} im Quadrat`);
    print(`Blatt ${id}: ${Math.round(residentsOf(sheet))} Einwohner, geschätzt`);
    const expected = estimateProfessions(sheets)
        .map(({ name, sheets: counts }) => ({ name, ...(counts[index] ?? { all: 0, main: 0 }) }))
        .toSorted((a, b) => b.all - a.all);
    for (const { name, all, main } of expected.filter(entry => entry.all >= HARDLY_ANYONE)) {
        print(`${name}: ${all.toFixed(1)}, davon Haupterwerb ${main.toFixed(1)}`);
    }
}

const [sheet] = process.argv.slice(2);
if (sheet === undefined) {
    const { people, landscapes } = await summarise();
    writeFileSync(PEOPLE_FILE, people);
    writeFileSync(LANDSCAPES_FILE, landscapes);
    print('data/estimates neu geschrieben');
} else {
    printSheet(sheet);
}
