import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

import sharp from 'sharp';

import { AREA, loadCorner } from '../src/farmsteads/corner.ts';
import { clearOf, hamletsOf, landmarksOf, settlementText, wordFor } from '../src/farmsteads/hamlet.ts';
import { nameFor, slug } from '../src/farmsteads/name.ts';
import { placeFarms } from '../src/farmsteads/place.ts';
import { drawPlan } from '../src/farmsteads/plan.ts';
import { DATA_DIR } from '../src/fingerprint.ts';

/** Households of each rank in this corner, agreed with Bastian on 2027-01-02. What exists already counts. */
const WANTED = [
    { rank: 'grosser-bauer', count: 6, hectares: 20 },
    { rank: 'bauer', count: 22, hectares: 10 },
    { rank: 'koetter', count: 24, hectares: 2 },
] as const;
const OUT = new URL('../download/', import.meta.url).pathname;

/** What is written stays, so a second run only adds what is still missing (ADR 0038). */
const isWriting = process.argv[2] === 'schreiben';

const { data, land, cells, plots, sites, settled, ranks } = await loadCorner();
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
    cells,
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
