import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { drawFarm } from '../src/farm.ts';
import { drawHerd, headsOf } from '../src/herd.ts';
import { loadParts, loadSettlement, settlementIds } from '../src/load.ts';
import { toText } from '../src/text.ts';

const ROOT = resolve(import.meta.dirname, '../../../data');

/** Draws farms and herds that have no file yet. What is recorded stays, unless its name follows the command. */
const again = new Set(process.argv.slice(2));
for (const id of settlementIds(ROOT)) {
    const { farms, herds, landscape } = loadSettlement(ROOT, id);
    const parts = loadParts(ROOT, id).filter(part => !(again.has(part.id) && part.by === 'los'));
    mkdirSync(join(ROOT, 'scenes', id), { recursive: true });
    for (const site of farms) {
        if (parts.some(part => part.id === site.id)) continue;
        const around = parts.flatMap(({ things }) => things);
        const { part, left } = drawFarm(site, landscape, around);
        parts.push(part);
        writeFileSync(join(ROOT, 'scenes', id, `${part.id}.json`), toText(part));
        const missing = left.length === 0 ? '' : `, ohne Platz: ${left.join(', ')}`;
        process.stdout.write(`${id}/${part.id}: ${part.things.length} Dinge${missing}\n`);
    }
    const alone = farms.filter(farm => farm.alone).map(farm => farm.id);
    for (const herd of herds) {
        if (parts.some(part => part.id === herd.id)) continue;
        const around = parts.flatMap(({ things }) => things);
        const part = drawHerd(herd, headsOf(parts, herd.kind, alone), around);
        parts.push(part);
        writeFileSync(join(ROOT, 'scenes', id, `${part.id}.json`), toText(part));
        process.stdout.write(`${id}/${part.id}: ${part.things.length} Dinge\n`);
    }
}
