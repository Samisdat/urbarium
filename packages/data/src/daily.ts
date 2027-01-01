import { readAlmanac } from './almanac.ts';
import { readCrafts } from './craft.ts';
import { readDeliveries } from './delivery.ts';
import { readMeans } from './means.ts';
import { readProfiles } from './profile.ts';
import { readPurses } from './purse.ts';

/** What people grew, gave and used: the deliveries, the crafts, the means of the houses, the money of the knights, the almanac, the villages and the profiles of the next ones. */
export function readDailyLife(known: Parameters<typeof readDeliveries>[0]) {
    const { deliveries, ...delivered } = readDeliveries(known);
    const { crafts, ...worked } = readCrafts(known.readAll);
    const { means, ...lived } = readMeans(known.readAll);
    const { purses, ...paid } = readPurses(known);
    const { almanac, villages, ...explained } = readAlmanac(known.readAll);
    const { profiles, ...planned } = readProfiles(known);
    return {
        entries: { deliveries, crafts, means, purses, almanac, villages, profiles },
        errors: [delivered, worked, lived, paid, explained, planned].flatMap(({ errors }) => errors),
        references: [delivered, worked, lived, paid, explained, planned].flatMap(({ references }) => references),
    };
}
