export const LEVELS = ['vermutet', 'erschlossen', 'belegt'] as const;
export type Level = (typeof LEVELS)[number];

const WINDOW = { from: 1250, to: 1350 } as const;

export interface Evidence {
    year: number;
    /** A human accepted this mention in solarsteinn (ADR 0010). */
    verified: boolean;
    /** The mention dates a building that is still standing (ADR 0008, "Denkmäler als Anker"). */
    stillStanding: boolean;
}

/** Derives how certain the existence around 1300 is (ADR 0008). Unverified mentions never count. */
export function existenceLevel(evidence: readonly Evidence[]): Level {
    const verified = evidence.filter(entry => entry.verified);
    if (verified.length === 0) return 'vermutet';

    const inWindow = verified.some(({ year }) => year >= WINDOW.from && year <= WINDOW.to);
    const before = verified.some(({ year }) => year < WINDOW.from);
    const after = verified.some(({ year }) => year > WINDOW.to);
    const anchored = verified.some(({ year, stillStanding }) => stillStanding && year <= WINDOW.to);

    return inWindow || anchored || (before && after) ? 'belegt' : 'erschlossen';
}

/** Nobody has checked it yet, so it counts as a guess, whatever the file says (ADR 0010). */
export const checkedLevel = (level: Level, verified: boolean): Level => (verified ? level : 'vermutet');

/** The map shows the weaker of existence and position (ADR 0008). */
export function weakerLevel(a: Level, b: Level): Level {
    return LEVELS.indexOf(a) <= LEVELS.indexOf(b) ? a : b;
}
