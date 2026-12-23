import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { allJobs, CAPABILITIES, checksums, fetchJob, mapLayer, request } from '../src/download.ts';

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

const probe = process.argv.includes('probe');
mkdirSync(FOLDER, { recursive: true });
const layer = mapLayer(Buffer.from(await request(CAPABILITIES, net)).toString('utf8'));
say(`Kartenebene: ${layer}\n`);
const { heights, maps } = allJobs(layer);

if (probe) {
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
