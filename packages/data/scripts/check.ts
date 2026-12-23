import { resolve } from 'node:path';

import { loadDataset } from '../src/index.ts';

const { places, errors } = loadDataset(resolve(import.meta.dirname, '../../../daten'));

for (const error of errors) console.error(error);
if (errors.length > 0) process.exit(1);
process.stdout.write(`${places.length} Orte geprüft, alles in Ordnung\n`);
