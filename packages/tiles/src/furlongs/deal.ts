import { FARMS } from '@urbarium/data';
import { areaOf, stripArea } from '@urbarium/scene';

import { noise } from '../random.ts';

import type { Bundle } from './split.ts';
import type { Rank } from '@urbarium/scene';

export interface Holder {
    id: string;
    rank: Rank;
}

/**
 * Deals the strips of one field. The next strip goes to whoever is furthest behind, so everybody has some in every bundle
 * and lies between the neighbours.
 */
export function deal(bundles: readonly Bundle[], holders: readonly Holder[], seed: number): string[][] {
    const whole = holders.reduce((sum, { rank }) => sum + FARMS[rank].hectares, 0);
    const total = bundles.reduce((sum, { corners }) => sum + areaOf(corners), 0);
    const open = holders.map(({ id, rank }) => ({ id, left: (FARMS[rank].hectares / whole) * total, last: false }));
    const start = new Map(open.map(({ id, left }) => [id, left]));
    let count = 0;
    return bundles.map(bundle =>
        Array.from({ length: bundle.strips }, (_, index) => {
            count++;
            const urge = ({ id, left, last }: (typeof open)[number], holder: number) =>
                (left / (start.get(id) ?? 1)) * (last ? 0.7 : 1) + 0.12 * noise(count, holder, seed);
            const scores = open.map(urge);
            const next = open[scores.indexOf(Math.max(...scores))];
            if (next === undefined) throw new Error('nobody holds land');
            for (const holder of open) holder.last = holder === next;
            next.left -= stripArea(bundle, index);
            return next.id;
        })
    );
}
