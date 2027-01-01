import { readAlmanac } from './almanac.ts';
import { readDeliveries } from './delivery.ts';
import { readPurses } from './purse.ts';

/** What people grew, gave and used: the deliveries, the money of the knights, the almanac and the villages. */
export function readDailyLife(known: Parameters<typeof readDeliveries>[0]) {
    const { deliveries, ...delivered } = readDeliveries(known);
    const { purses, ...paid } = readPurses(known);
    const { almanac, villages, ...explained } = readAlmanac(known.readAll);
    return {
        entries: { deliveries, purses, almanac, villages },
        errors: [...delivered.errors, ...paid.errors, ...explained.errors],
        references: [...delivered.references, ...paid.references, ...explained.references],
    };
}
