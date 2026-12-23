import { resolve } from 'node:path';

import { loadDataset } from '../src/index.ts';

const { places, lines, areas, findings, errors } = loadDataset(resolve(import.meta.dirname, '../../../daten'));

for (const error of errors) console.error(error);
if (errors.length > 0) process.exit(1);
process.stdout.write(
    `${places.length} Orte, ${lines.length} Linien, ${areas.length} Flächen und ${findings.usages.length + findings.activities.length} Befunde geprüft, alles in Ordnung\n`
);
