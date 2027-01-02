import { readAlmanac } from './almanac.ts';
import { readCrafts } from './craft.ts';
import { readDeliveries } from './delivery.ts';
import { readMeans } from './means.ts';
import { readModel } from './model.ts';
import { readProfiles } from './profile.ts';
import { readPurses } from './purse.ts';

/** What people grew, gave and used: the deliveries, the crafts, the means of the houses, the money of the knights, the almanac, the villages, the profiles of the next ones and the numbers behind it all. */
export function readDailyLife(known: Parameters<typeof readDeliveries>[0] & { root: string }) {
    const model = readModel(known.root);
    const { deliveries, ...delivered } = readDeliveries(known);
    const { crafts, ...worked } = readCrafts(known.readAll);
    const { means, ...lived } = readMeans(known.readAll);
    const { purses, ...paid } = readPurses(known);
    const { almanac, villages, ...explained } = readAlmanac(known.readAll);
    const { profiles, ...planned } = readProfiles(known);
    return {
        entries: { deliveries, crafts, means, purses, almanac, villages, profiles },
        errors: [delivered, worked, lived, paid, explained, planned, model].flatMap(({ errors }) => errors),
        references: [delivered, worked, lived, paid, explained, planned, model].flatMap(({ references }) => references),
    };
}
