import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { EXTENT } from '@urbarium/grid';

import {
    allJobs,
    CAPABILITIES,
    checksums,
    fetchJob,
    HEIGHT_CELL,
    heightBlocks,
    mapJob,
    mapLayer,
    request,
    sheetArea,
    sheetBlocks,
} from '../src/download.ts';
import { joinHeights } from '../src/mosaic.ts';
import { cutSoil, packSoil, SOIL_URL } from '../src/soil.ts';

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

/** The soil map is one file of 641 MB. curl shows its progress and goes on where a broken download stopped. */
async function fetchSoil(): Promise<void> {
    const folder = join(FOLDER, 'boden');
    const original = join(folder, 'bk50.gpkg');
    const archive = join(folder, 'bk50.zip');
    mkdirSync(folder, { recursive: true });
    if (!existsSync(archive)) {
        const part = `${archive}.teil`;
        const options = ['--fail', '--location', '--retry', '5', '--continue-at', '-', '--output', part];
        execFileSync('curl', [...options, SOIL_URL], { stdio: 'inherit' });
        // Broken archives would only show after the name says they are finished.
        try {
            execFileSync('unzip', ['-tq', part], { stdio: 'inherit' });
        } catch (error) {
            rmSync(part);
            throw new Error('Das Archiv ist beschädigt und wurde gelöscht. Bitte noch einmal starten.', {
                cause: error,
            });
        }
        renameSync(part, archive);
    }
    // Only the GeoPackage, under a name of our own: macOS refuses the umlauts in the other files' names.
    const inside = execFileSync('unzip', ['-Z1', archive], { encoding: 'latin1' }).split(/\r?\n/);
    const count = inside.filter(name => name.endsWith('.gpkg')).length;
    if (count !== 1) throw new Error(`${count} GeoPackages im Archiv statt einem`);
    say('Entpacke …\n');
    // Left over from the first version of this script, which unpacked everything.
    rmSync(join(folder, 'original'), { recursive: true, force: true });
    const output = openSync(original, 'w');
    try {
        execFileSync('unzip', ['-p', archive, '*.gpkg'], { stdio: ['ignore', output, 'inherit'] });
    } finally {
        closeSync(output);
    }

    say('Schneide das Quadrat aus …\n');
    const result = join(folder, 'quadrat');
    rmSync(result, { recursive: true, force: true });
    say(`${await cutSoil(original, result, EXTENT)}\n`);
    rmSync(original);
    const { soil, valleys } = await packSoil(result);
    writeFileSync(join(folder, 'soil.png'), soil);
    writeFileSync(join(folder, 'valleys.png'), valleys);
    // Without this, macOS adds a second file to every file.
    const env = { ...process.env, COPYFILE_DISABLE: '1' };
    execFileSync('tar', ['-czf', 'boden-quadrat.tar.gz', 'quadrat'], { cwd: folder, env });
    const target = join(folder, 'boden-quadrat.tar.gz');
    say(`Fertig: ${target} (${(statSync(target).size / 1e6).toFixed(1)} MB)\n`);
}

const askLayer = async () => {
    const layer = mapLayer(Buffer.from(await request(CAPABILITIES, net)).toString('utf8'));
    say(`Kartenebene: ${layer}\n`);
    return layer;
};

/** One sheet in one archive: heights at 10 m as a single picture, and the map of 1846. */
async function fetchSheet(name: string): Promise<void> {
    const area = sheetArea(name);
    const { heights, maps } = sheetBlocks(area);
    const layer = await askLayer();
    const mapJobs = maps.map(block => mapJob(block, layer));
    await fetchAll(
        'Höhen',
        heights.map(({ job }) => job)
    );
    await fetchAll('Uraufnahme', mapJobs);

    const picture = `heights-${name}.png`;
    const files = heights.map(({ bounds, job }) => ({ bounds, file: join(FOLDER, job.file) }));
    writeFileSync(join(FOLDER, picture), await joinHeights(files, area, HEIGHT_CELL));
    const sums = `SHA256SUMS-${name}`;
    writeFileSync(join(FOLDER, sums), checksums([...heights.map(({ job }) => job), ...mapJobs], FOLDER));
    const archive = `blatt-${name}.tar.gz`;
    const env = { ...process.env, COPYFILE_DISABLE: '1' };
    const inside = [picture, sums, ...mapJobs.map(({ file }) => file)];
    execFileSync('tar', ['-czf', archive, ...inside], { cwd: FOLDER, env });
    say(`Fertig: ${join(FOLDER, archive)} (${(statSync(join(FOLDER, archive)).size / 1e6).toFixed(1)} MB)\n`);
}

const mode = process.argv[2] ?? 'alles';
if (!['alles', 'blatt', 'boden', 'hoehen', 'probe'].includes(mode)) {
    throw new Error(`Unbekannt: ${mode}. Möglich sind probe, blatt, hoehen und boden.`);
}
mkdirSync(FOLDER, { recursive: true });

if (mode === 'boden') {
    await fetchSoil();
} else if (mode === 'blatt') {
    await fetchSheet(process.argv[3] ?? '');
} else if (mode === 'hoehen') {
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
    const { heights, maps } = allJobs(await askLayer());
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
