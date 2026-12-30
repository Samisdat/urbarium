import { resolve } from 'node:path';

import { loadDataset } from '../src/index.ts';

const { places, lines, roads, trade, quarters, people, families, areas, findings, errors } = loadDataset(
    resolve(import.meta.dirname, '../../../data')
);

for (const error of errors) console.error(error);
if (errors.length > 0) process.exit(1);
const houses = quarters.flatMap(quarter => quarter.houses);
const checks = [
    ...places.flatMap(place => [place.positionVerified, ...place.mentions.map(({ verified }) => verified)]),
    ...[...roads, ...trade, ...houses, ...people, ...families].flatMap(({ mentions }) =>
        mentions.map(({ verified }) => verified)
    ),
];
const withoutPatron = places
    .filter(({ churchyard, kind, patron }) => (churchyard || kind === 'pfarrkirche') && !patron)
    .map(({ id }) => id);
const assumed = places.filter(({ residents }) => residents?.statement.references.length === 0).map(({ id }) => id);
process.stdout.write(
    `${places.length} Orte, ${roads.length} Straßen, ${trade.length} Handelsbelege, ${houses.length} Häuser, ${people.length} Personen, ${families.length} Familien, ${lines.length} Linien, ${areas.length} Flächen und ${findings.usages.length + findings.activities.length} Befunde geprüft, alles in Ordnung\n` +
        `${checks.filter(Boolean).length} von ${checks.length} Lagen und Nennungen in solarsteinn geprüft\n` +
        `Ohne Quelle, nur angenommen: Einwohner von ${assumed.join(', ')}\n` +
        `Kirchen ohne Patron: ${withoutPatron.join(', ')}\n`
);
