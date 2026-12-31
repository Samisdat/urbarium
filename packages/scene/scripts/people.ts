import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { drawHousehold, furnish } from '../src/household.ts';
import { loadEveryday, loadHouseholds, loadParts, loadSettlement, settlementIds } from '../src/load.ts';
import { namesSchema } from '../src/people.ts';
import { toText } from '../src/text.ts';
import { tie } from '../src/ties.ts';

import type { Trade } from '../src/people.ts';
import type { Part } from '../src/thing.ts';

const ROOT = resolve(import.meta.dirname, '../../../data');

/** Who runs the workshops: the nearest cottages, because cottagers cannot live on their fields alone. Assumed. */
const TRADES: Record<string, Trade> = {
    'kotten-bach': 'schmied',
    'kotten-sued': 'mueller',
    'kotten-ost-1': 'kalkbrenner',
    'kotten-ost-2': 'hirte',
};
/** Names after farm or work like in the lists of Gerresheim. */
const BYNAMES: Record<string, string> = {
    'hof-hintergasse': 'von der Hintergasse',
    'hof-nordwest': 'von der Westgasse',
    'hof-strasse': 'von der Straße',
    'hof-duesselaue': 'jenseits der Düssel',
    'hof-zu-duessel': 'der Meier',
    'kotten-bach': 'der Schmied',
    'kotten-sued': 'der Müller',
    'kotten-ost-1': 'der Kalkbrenner',
    'kotten-ost-2': 'der Hirte',
};

const names = namesSchema.parse(JSON.parse(readFileSync(join(ROOT, 'names.json'), 'utf8')));
const everyday = loadEveryday(ROOT);
const isHome = ({ kind }: Part) => kind === 'hof' || kind === 'pfarrhof';

/** Draws people for every farm that has none yet. Whoever is recorded stays, whatever the rules say by then. */
for (const id of settlementIds(ROOT)) {
    const { year } = loadSettlement(ROOT, id);
    const recorded = loadHouseholds(ROOT, id);
    const homes = loadParts(ROOT, id).filter(part => isHome(part) && !recorded.some(house => house.id === part.id));
    const fresh = homes.map(part =>
        drawHousehold({ id: part.id, rank: part.rank, trade: TRADES[part.id], byname: BYNAMES[part.id] }, names, year)
    );
    tie(fresh, recorded, names, year);
    mkdirSync(join(ROOT, 'residents', id), { recursive: true });
    const seen = new Map<string, number>();
    for (const key of recorded.flatMap(house =>
        house.residents.flatMap(({ treasure, joy, worry }) => [treasure, joy, worry])
    ))
        seen.set(key, (seen.get(key) ?? 0) + 1);
    for (const draft of fresh) {
        const house = furnish(draft, everyday, year, seen);
        writeFileSync(join(ROOT, 'residents', id, `${house.id}.json`), toText(house));
        process.stdout.write(`${id}/${house.id}: ${house.residents.map(({ name }) => name).join(', ')}\n`);
    }
}
