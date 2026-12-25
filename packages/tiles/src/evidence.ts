import type { ActivityFinding, Findings, Level, Usage } from '@urbarium/data';
import type { Point } from '@urbarium/grid';

export type Use = 'wood' | 'arable' | 'meadow' | 'pasture' | 'orchard';

/** Kinds of woods look the same on the map so far, only the reason of a cell tells them apart (ADR 0029). */
const USE: Record<Usage, Use> = {
    wald: 'wood',
    niederwald: 'wood',
    hutewald: 'wood',
    acker: 'arable',
    wiese: 'meadow',
    weide: 'pasture',
    obst: 'orchard',
};
/** How far an unsettled finding moves the score of a cell. An old wood weighs 1.6. */
const HINT: Record<Level, number> = { belegt: 0, erschlossen: 1.5, vermutet: 0.7 };

export interface Decision {
    use: Use;
    reason: string;
}

export interface Evidence {
    /** The use a source settles. Nothing may overrule it. */
    settled: (cell: number) => Decision | undefined;
    /** False where a source rules this use out. */
    allows: (cell: number, use: Use) => boolean;
    /** Raises or lowers the score of a use because of unsettled findings. */
    bonus: (cell: number, use: Use) => number;
    /** What an unsettled finding suggests where the model has no opinion. */
    hinted: (cell: number) => Decision | undefined;
}

const distance = (cell: Point, spot: { east: number; north: number }) =>
    Math.hypot(cell.x - spot.east, cell.y - spot.north);

/** Translates findings into what they mean for every cell. */
export function readFindings(cells: readonly Point[], { usages }: Findings): Evidence {
    const settled = new Map<number, Decision>();
    const hinted = new Map<number, Decision>();
    const forbidden = new Map<number, Set<Use>>();
    const bonus = new Map<string, number>();

    // "Not a coppice" still leaves room for other woods, so only "not a wood" speaks against woods.
    const telling = usages.filter(({ usage, excluded }) => !excluded || usage === 'wald' || USE[usage] !== 'wood');
    for (const finding of telling) {
        const use = USE[finding.usage];
        const reason = `befund:${finding.id}`;
        const reached = cells.flatMap((cell, index) => (distance(cell, finding) <= finding.radius ? [index] : []));
        for (const index of reached) {
            if (finding.level !== 'belegt') {
                const key = `${index} ${use}`;
                bonus.set(key, (bonus.get(key) ?? 0) + (finding.excluded ? -1 : 1) * HINT[finding.level]);
                if (!finding.excluded) hinted.set(index, { use, reason });
            } else if (finding.excluded) {
                forbidden.set(index, (forbidden.get(index) ?? new Set()).add(use));
            } else {
                settled.set(index, { use, reason });
            }
        }
    }

    return {
        settled: index => settled.get(index),
        hinted: index => hinted.get(index),
        allows: (index, use) => {
            const known = settled.get(index);
            return known === undefined ? forbidden.get(index)?.has(use) !== true : known.use === use;
        },
        bonus: (index, use) => {
            const own = bonus.get(`${index} ${use}`) ?? 0;
            const other = hinted.get(index);
            // A hint at an orchard also speaks against woods and fields at the same spot.
            const against = other === undefined || other.use === use ? 0 : (bonus.get(`${index} ${other.use}`) ?? 0);
            return own - Math.max(0, against);
        },
    };
}

/** How much a cell looks like something else than `use`. Land for charcoal is best where there are woods anyway. */
export const resistanceOf = (use: Use, woodiness: number) => (use === 'wood' ? -woodiness : woodiness);

/**
 * Reserves the land an activity needs, as close to it as possible. `resistance` is how much a cell looks
 * like something else, undefined where the land is not available.
 */
export function applyActivities(
    cells: readonly Point[],
    activities: readonly ActivityFinding[],
    cellSize: number,
    resistance: (cell: number, use: Use) => number | undefined
): Map<number, Decision> {
    const reserved = new Map<number, Decision>();
    for (const activity of activities) {
        const { rule } = activity;
        const candidates = cells.flatMap((cell, index) => {
            const away = distance(cell, activity);
            const against = resistance(index, USE[rule.usage]);
            const available = away <= rule.radius && against !== undefined && !reserved.has(index);
            return available ? [{ index, cost: away / rule.radius + against }] : [];
        });
        candidates.sort((a, b) => a.cost - b.cost || a.index - b.index);
        const needed = Math.round((rule.hectares * 10_000) / cellSize ** 2);
        for (const { index } of candidates.slice(0, needed)) {
            reserved.set(index, { use: USE[rule.usage], reason: `regel:${rule.id} befund:${activity.id}` });
        }
    }
    return reserved;
}
