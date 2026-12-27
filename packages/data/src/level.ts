export const LEVELS = ['vermutet', 'erschlossen', 'belegt'] as const;
export type Level = (typeof LEVELS)[number];

/** The edge on the map only knows three levels. They follow from the probability in percent (ADR 0019). */
export function levelOf(probability: number): Level {
    if (probability >= 90) return 'belegt';
    return probability > 50 ? 'erschlossen' : 'vermutet';
}

/** Nobody has checked it yet, so it counts as a guess, whatever the file says (ADR 0010). */
export const checkedLevel = (level: Level, verified: boolean): Level => (verified ? level : 'vermutet');

/** The map shows the weaker of existence and position (ADR 0008). */
export function weakerLevel(a: Level, b: Level): Level {
    return LEVELS.indexOf(a) <= LEVELS.indexOf(b) ? a : b;
}
