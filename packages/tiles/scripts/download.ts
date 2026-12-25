import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { EXTENT } from '@urbarium/grid';

import { allJobs, CAPABILITIES, checksums, fetchJob, heightBlocks, mapLayer, request } from '../src/download.ts';
import { joinHeights } from '../src/mosaic.ts';

import type { Job, Net } from '../src/download.ts';

const FOLDER = fileURLToPath(new URL('../download', import.meta.url));
/** Few at a time, the service belongs to everybody. */
const PARALLEL = 3;
const net: Net = { fetch, wait: async milliseconds => wait(milliseconds) };
const say = (text: string) => process.stdout.write(text);

async function fetchAll(name: string, jobs: readonly Job[]): Promise<void> {
    const queue = [...jobs];
    let done = 0;
    const work = async () => {
        for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
            await fetchJob(job, FOLDER, net);
            done += 1;
            say(`\r${name}: ${done} von ${jobs.length}`);
        }
    };
    await Promise.all(Array.from({ length: PARALLEL }, work));
    say('\n');
}

const mode = process.argv[2] ?? 'alles';
if (!['alles', 'hoehen', 'probe'].includes(mode)) throw new Error(`Unbekannt: ${mode}. Möglich sind probe und hoehen.`);
mkdirSync(FOLDER, { recursive: true });

if (mode === 'hoehen') {
    const blocks = heightBlocks();
    const [first, ...rest] = blocks;
    if (first === undefined) throw new Error('Das Quadrat ist leer');
    // The first block alone, joined and written: a wrong format shows after seconds, not after 900 requests.
    await fetchAll('Probe', [first.job]);
    const fileOf = ({ bounds, job }: (typeof blocks)[number]) => ({ bounds, file: join(FOLDER, job.file) });
    await joinHeights([fileOf(first)], first.bounds);
    await fetchAll(
        'Höhen',
        rest.map(({ job }) => job)
    );
    const target = join(FOLDER, 'hoehen-quadrat.png');
    writeFileSync(target, await joinHeights(blocks.map(fileOf), EXTENT));
    say(`Fertig: ${target}\n`);
} else {
    const layer = mapLayer(Buffer.from(await request(CAPABILITIES, net)).toString('utf8'));
    say(`Kartenebene: ${layer}\n`);
    const { heights, maps } = allJobs(layer);
    if (mode === 'probe') {
        await fetchAll('Höhen', heights.slice(0, 1));
        await fetchAll('Uraufnahme', maps.slice(0, 1));
        say(`Probe fertig. Bitte ansehen: ${join(FOLDER, maps[0]?.file ?? '')}\n`);
    } else {
        await fetchAll('Höhen', heights);
        await fetchAll('Uraufnahme', maps);
        writeFileSync(join(FOLDER, 'SHA256SUMS'), checksums([...heights, ...maps], FOLDER));
        for (const name of ['hoehen', 'uraufnahme']) {
            execFileSync('tar', ['-czf', `${name}.tar.gz`, name, 'SHA256SUMS'], { cwd: FOLDER });
        }
        say(`Fertig. Die beiden Archive liegen in ${FOLDER}\n`);
    }
}
