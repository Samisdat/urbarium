import { readAlmanac } from './almanac.ts';
import { readCrafts } from './craft.ts';
import { readDeliveries } from './delivery.ts';
import { readMeans } from './means.ts';
import { readPurses } from './purse.ts';

/** What people grew, gave and used: the deliveries, the crafts, the means of the houses, the money of the knights, the almanac and the villages. */
export function readDailyLife(known: Parameters<typeof readDeliveries>[0]) {
    const { deliveries, ...delivered } = readDeliveries(known);
    const { crafts, ...worked } = readCrafts(known.readAll);
    const { means, ...lived } = readMeans(known.readAll);
    const { purses, ...paid } = readPurses(known);
    const { almanac, villages, ...explained } = readAlmanac(known.readAll);
    return {
        entries: { deliveries, crafts, means, purses, almanac, villages },
        errors: [...delivered.errors, ...worked.errors, ...lived.errors, ...paid.errors, ...explained.errors],
        references: [
            ...delivered.references,
            ...worked.references,
            ...lived.references,
            ...paid.references,
            ...explained.references,
        ],
    };
}
