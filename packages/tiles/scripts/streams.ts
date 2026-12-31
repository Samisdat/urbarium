import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';

import { applyFixes, foreignLines, toGeoJson } from '../src/brooks.ts';
import { DATA_DIR, HEIGHTS_FILE, SQUARE_FILE, VALLEY_FILE } from '../src/fingerprint.ts';
import { loadTerrain, SQUARE } from '../src/heights.ts';
import { loadRelief } from '../src/relief.ts';
import { findBrooks, isComputed, knownWaters } from '../src/streams.ts';

/** Computes the brooks anew, puts the corrections from data/fixes on top and writes them to data/lines (ADR 0035). */
const fileOf = (id: string) => `${DATA_DIR}/lines/${id}.geojson`;

const data = loadDataset(DATA_DIR);
if (data.errors.length > 0) throw new Error(data.errors.join('\n'));
const relief = await loadRelief(VALLEY_FILE, await loadTerrain(HEIGHTS_FILE), await loadTerrain(SQUARE_FILE, SQUARE));
const { brooks, errors: lost } = applyFixes(findBrooks(relief, knownWaters(data), COVERAGE), data.fixes);
const errors = [...foreignLines(data.lines, data.fixes), ...lost];

const report = (what: string, ids: readonly string[]) =>
    ids.length === 0 ? '' : `${what}: ${ids.toSorted().join(', ')}\n`;

if (errors.length > 0) {
    process.stderr.write(`${errors.join('\n')}\nNichts geschrieben.\n`);
    process.exitCode = 1;
} else {
    const before = data.lines.filter(line => isComputed(line, data.fixes)).map(({ id }) => id);
    const isNew = ({ id }: { id: string }) => !existsSync(fileOf(id));
    const created = brooks.filter(isNew);
    const changed = brooks.filter(
        brook => !isNew(brook) && readFileSync(fileOf(brook.id), 'utf8') !== toGeoJson(brook)
    );
    const gone = before.filter(id => brooks.every(brook => brook.id !== id));
    for (const brook of [...created, ...changed]) writeFileSync(fileOf(brook.id), toGeoJson(brook));
    for (const id of gone) rmSync(fileOf(id));
    process.stdout.write(
        `${brooks.length} Bäche berechnet, ${data.fixes.length} Korrekturen angewendet\n` +
            report(
                'Neu',
                created.map(({ id }) => id)
            ) +
            report(
                'Geändert',
                changed.map(({ id }) => id)
            ) +
            report('Entfallen', gone)
    );
}
