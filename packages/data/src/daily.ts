import { readAlmanac } from './almanac.ts';
import { readDeliveries } from './delivery.ts';

/** What people grew, gave and used: the deliveries, the almanac and the villages. */
export function readDailyLife(known: Parameters<typeof readDeliveries>[0]) {
    const { deliveries, ...delivered } = readDeliveries(known);
    const { almanac, villages, ...explained } = readAlmanac(known.readAll);
    return {
        entries: { deliveries, almanac, villages },
        errors: [...delivered.errors, ...explained.errors],
        references: [...delivered.references, ...explained.references],
    };
}
