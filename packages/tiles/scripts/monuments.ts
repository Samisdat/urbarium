import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { loadDataset } from '@urbarium/data';

import { fetchLand } from '../src/monuments/land.ts';
import { candidatesOf, toCsv, withLandPoints } from '../src/monuments/table.ts';
import { fetchLists } from '../src/monuments/wikipedia.ts';

import type { Net } from '../src/download.ts';
import type { LandMonument } from '../src/monuments/land.ts';

const DATA = fileURLToPath(new URL('../../../data', import.meta.url));
const FOLDER = fileURLToPath(new URL('../download/denkmaeler', import.meta.url));
const LAND = join(FOLDER, 'land-nrw.json');
const SEEKS_CHURCH = 'Wo die alte Kirche stand, ist noch zu prüfen';
/** Wikipedia asks every program to say who it is. */
const headers = { 'User-Agent': 'urbarium (https://github.com/Samisdat/urbarium)' };
const net: Net = {
    fetch: async (url, init) => fetch(url, { ...init, headers }),
    wait: async milliseconds => wait(milliseconds),
};
const say = (text: string) => process.stdout.write(text);

/** The state's service is often down. The candidates are useful without it, so its failure is told, not fatal. */
async function landMonuments(): Promise<LandMonument[]> {
    try {
        const land = await fetchLand(net, (done, all) => say(`\rLandesdienst: ${done} von ${all}`));
        say('\n');
        writeFileSync(LAND, `${JSON.stringify(land, null, 1)}\n`);
        return land;
    } catch (error) {
        say(`\nLandesdienst übersprungen, es fehlen nur Lagen. ${error instanceof Error ? error.message : ''}\n`);
        return [];
    }
}

const mode = process.argv[2] ?? 'alles';
if (!['alles', 'wikipedia'].includes(mode)) throw new Error(`Unbekannt: ${mode}. Möglich ist wikipedia.`);
mkdirSync(FOLDER, { recursive: true });

const { places, errors } = loadDataset(DATA);
if (errors.length > 0) throw new Error(`Die Daten haben Fehler: ${errors.join('\n')}`);
const known = places.map(({ id, east, north }) => ({
    id,
    east,
    north,
    seeksChurch: readFileSync(join(DATA, 'places', `${id}.md`), 'utf8').includes(SEEKS_CHURCH),
}));

const lists = await fetchLists(net, count => say(`\rWikipedia: ${count} Listen`));
say('\n');
/** Anyone can break a list in Wikipedia. That must not cost the other lists. */
const found = [...lists].flatMap(([title, text]) => {
    try {
        return candidatesOf(title, text);
    } catch (error) {
        say(`Nicht lesbar: ${title}. ${error instanceof Error ? error.message : ''}\n`);
        return [];
    }
});
const candidates = mode === 'wikipedia' ? found : withLandPoints(found, await landMonuments());
const target = join(FOLDER, 'kandidaten.csv');
writeFileSync(target, toCsv(candidates, known));
const without = candidates.filter(({ point }) => point === undefined).length;
say(`${candidates.length} Kandidaten, davon ${without} ohne Lage\nFertig: ${target}\n`);
