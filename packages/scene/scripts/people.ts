import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { drawHousehold } from '../src/household.ts';
import { loadCharacters, loadHouseholds, loadParts, loadSettlement, settlementIds } from '../src/load.ts';
import { householdSchema, namesFor, namesSchema } from '../src/people.ts';
import { rollCharacters, toldIn } from '../src/roll.ts';
import { toText } from '../src/text.ts';
import { tie } from '../src/ties.ts';

import type { Part } from '../src/thing.ts';

const ROOT = resolve(import.meta.dirname, '../../../data');

const known = namesSchema.parse(JSON.parse(readFileSync(join(ROOT, 'names.json'), 'utf8')));
const characters = loadCharacters(ROOT);
const isHome = ({ kind }: Part) => kind === 'hof' || kind === 'pfarrhof';

/** Draws people for every farm that has none yet, and a character for everybody without one. Whoever is recorded stays, whatever the rules say by then. */
const villages = settlementIds(ROOT);
for (const id of villages) {
    const names = namesFor(known, id);
    const { year, neighbours, homes: farms } = loadSettlement(ROOT, id);
    const recorded = loadHouseholds(ROOT, id);
    const homes = loadParts(ROOT, id).filter(part => isHome(part) && !recorded.some(house => house.id === part.id));
    const fresh = homes.map(part => {
        const { trade, byname, estate } = farms.find(home => home.id === part.id) ?? {};
        return drawHousehold({ id: part.id, rank: part.rank, trade, byname, estate }, names, year);
    });
    tie(fresh, recorded, { names, year, neighbours });
    mkdirSync(join(ROOT, 'residents', id), { recursive: true });
    const drawn = fresh.map(draft => {
        const { rank: _, open: _o, ...house } = draft;
        return householdSchema.parse(house);
    });
    const village = {
        id,
        elsewhere: toldIn(villages.filter(other => other !== id).flatMap(other => loadHouseholds(ROOT, other))),
        households: [...recorded, ...drawn],
        parts: loadParts(ROOT, id),
        year,
    };
    for (const house of rollCharacters(village, characters)) {
        writeFileSync(join(ROOT, 'residents', id, `${house.id}.json`), toText(house));
        process.stdout.write(`${id}/${house.id}: ${house.residents.map(({ name }) => name).join(', ')}\n`);
    }
}
