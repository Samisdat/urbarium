import { stripArea } from '@urbarium/scene';

import type { Furlong } from '@urbarium/scene';

/** What every farm of the village has in the shared fields, in words. */
export function farmlandOf(furlongs: readonly Furlong[]): Record<string, string> {
    const land: Record<string, { strips: number; metres: number }> = {};
    for (const furlong of furlongs) {
        for (const [index, owner] of (furlong.owners ?? []).entries()) {
            const known = land[owner] ?? { strips: 0, metres: 0 };
            land[owner] = { strips: known.strips + 1, metres: known.metres + stripArea(furlong, index) };
        }
    }
    return Object.fromEntries(
        Object.entries(land).map(([owner, { strips, metres }]) => {
            const hectares = (metres / 10_000).toLocaleString('de-DE', { maximumFractionDigits: 1 });
            return [owner, `Acker: ${strips} Streifen in den drei Feldern, etwa ${hectares} ha. Angenommen.`];
        })
    );
}
