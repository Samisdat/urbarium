import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import { loadDataset } from '../src/index.ts';
import { entryList, parseRun, runFrame, runName } from '../src/run.ts';
import { areaOfRun, draw, isOnSheet, sampleSize } from '../src/sample.ts';
import { STEPS } from '../src/steps.ts';

import type { Run } from '../src/sample.ts';

const ROOT = resolve(import.meta.dirname, '../../..');
const DOCS = join(ROOT, 'docs/steps');
const RUNS = join(DOCS, 'runs');

function main([number, sheet]: readonly string[]) {
    const step = STEPS.find(({ id }) => id.startsWith(`${number}-`));
    if (step === undefined) {
        const known = STEPS.map(({ id, area }) => `  ${id}${area === 'sheet' ? ' <Blatt>' : ''}`).join('\n');
        throw new Error(`Aufruf: sample <Nr.> [Blatt], etwa sample 04 360-5680\nEinträge haben bisher:\n${known}`);
    }
    const area = areaOfRun(step, sheet);
    mkdirSync(RUNS, { recursive: true });
    const runs: Run[] = readdirSync(RUNS)
        .filter(file => file.startsWith(`${step.id}-`) && file.endsWith('.md') && !file.endsWith('-stichprobe.md'))
        .map(file => {
            try {
                return parseRun(readFileSync(join(RUNS, file), 'utf8'));
            } catch (error) {
                throw new Error(`${file}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
            }
        });
    const here = runs.filter(run => run.area === area);
    if (here.some(({ result }) => result === undefined)) {
        throw new Error(`Für ${step.id} ${area} ist noch ein Lauf offen. Erst „Geprüft“ und „Fehler“ eintragen.`);
    }

    const data = loadDataset(join(ROOT, 'data'));
    if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
    const entries = step
        .entries(data)
        .filter(({ at }) => step.area === 'whole' || (at !== undefined && isOnSheet(area, at)));
    if (entries.length === 0) throw new Error(`${step.id} hat auf ${area} noch keine Einträge`);

    const name = runName(step.id, area, here.length + 1);
    const sample = draw(entries, name, sampleSize(runs));
    const guide = readFileSync(join(DOCS, `${step.id}.md`), 'utf8');
    const protocol = join(RUNS, `${name}.md`);
    const frame = runFrame({
        step: step.id,
        area,
        number: Math.max(0, ...runs.map(run => run.number)) + 1,
        seed: name,
        date: new Date().toISOString().slice(0, 10),
        commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
        sources: /Quellenliste, Fassung (\d+)/.exec(guide)?.[1],
        drawn: sample.length,
        total: entries.length,
    });
    // Never replaces a protocol, somebody may have written into it.
    writeFileSync(protocol, frame, { flag: 'wx' });

    const markdown = sample.filter(({ file }) => file.endsWith('.md'));
    const others = sample.filter(({ file }) => !file.endsWith('.md'));
    const files = markdown.map(({ file }) => file);
    if (others.length > 0) {
        const list = join(RUNS, `${name}-stichprobe.md`);
        writeFileSync(list, entryList(name, others));
        files.push(relative(ROOT, list));
    }
    const inbox = join(RUNS, `${name}.txt`);
    writeFileSync(inbox, `${files.join('\n')}\n`);
    process.stdout.write(
        `${sample.length} von ${entries.length} Einträgen gezogen, Protokoll in ${relative(ROOT, protocol)}\n` +
            `Prüfen: solarsteinn - --chunk heading:2 < ${relative(ROOT, inbox)}\n`
    );
}

try {
    main(process.argv.slice(2));
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
