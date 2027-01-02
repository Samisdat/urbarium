import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { readAlmanac } from './almanac.ts';
import { readCrafts } from './craft.ts';
import { readDeliveries } from './delivery.ts';
import { readMeans } from './means.ts';
import { readModel } from './model.ts';
import { readPurses } from './purse.ts';
import { readSettlements } from './settlement.ts';

/** What people grew, gave and used: the deliveries, the crafts, the means of the houses, the money of the knights, the almanac, the villages, the houses of every settlement and the numbers behind it all. */
export function readDailyLife(
    known: Parameters<typeof readDeliveries>[0] &
        Omit<Parameters<typeof readSettlements>[0], 'projectionExists'> & { root: string }
) {
    const projectionExists = (id: string) => existsSync(join(known.root, `projections/${id}.md`));
    const model = readModel(known.root);
    const { deliveries, ...delivered } = readDeliveries(known);
    const { crafts, ...worked } = readCrafts(known.readAll);
    const { means, ...lived } = readMeans(known.readAll);
    const { purses, ...paid } = readPurses(known);
    const { almanac, villages, ...explained } = readAlmanac(known.readAll);
    const { settlements, ...settled } = readSettlements({ ...known, projectionExists });
    return {
        entries: { deliveries, crafts, means, purses, almanac, villages, settlements },
        errors: [delivered, worked, lived, paid, explained, settled, model].flatMap(({ errors }) => errors),
        references: [delivered, worked, lived, paid, explained, settled, model].flatMap(({ references }) => references),
    };
}
