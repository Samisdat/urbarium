import { resolve } from 'node:path';

import { assumptionsOf, loadDataset, previewOf } from '../src/index.ts';

const { places, lines, roads, trade, quarters, people, families, areas, findings, settlements, errors } = loadDataset(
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
const tonnes = (value: number) => value.toLocaleString('de-DE', { maximumFractionDigits: 1 });
// With a scene, the fields that are drawn count and not the rank.
const planned = settlements
    .filter(({ stage }) => stage < 4)
    .map(settlement => {
        const { left, lacking } = previewOf(settlement);
        const households = settlement.houses.length;
        return `${settlement.name}: ${households} ${households === 1 ? 'Haushalt' : 'Haushalte'}, ${tonnes(left)} t Korn übrig, ${tonnes(lacking)} t fehlen`;
    });
const open = settlements.flatMap(settlement => {
    const { all, accepted } = assumptionsOf(settlement);
    return all === accepted ? [] : [`${settlement.name} ${all - accepted} von ${all}`];
});
process.stdout.write(
    `${places.length} Orte, ${roads.length} Straßen, ${trade.length} Handelsbelege, ${houses.length} Häuser, ${people.length} Personen, ${families.length} Familien, ${lines.length} Linien, ${areas.length} Flächen und ${findings.usages.length + findings.activities.length} Befunde geprüft, alles in Ordnung\n` +
        `${checks.filter(Boolean).length} von ${checks.length} Lagen und Nennungen in solarsteinn geprüft\n` +
        `Ohne Quelle, nur angenommen: Einwohner von ${assumed.join(', ')}\n` +
        `Kirchen ohne Patron: ${withoutPatron.join(', ')}\n` +
        `Siedlungen vor Abgaben und Lohn: ${planned.join('; ')}\n` +
        `Annahmen in Siedlungen ohne Zustimmung: ${open.join(', ')}\n`
);
