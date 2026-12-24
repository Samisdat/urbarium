import type { Level } from './level.ts';
import type { Mention } from './mention.ts';

/** How something came onto the map, or why it is missing there (ADR 0022). */
export type Origin = 'belegt' | 'erschlossen' | 'zurueckgeschrieben' | 'hochgerechnet' | 'ergaenzt' | 'weggelassen';

/** Whoever is named only after this year is known from a much later time. */
const LATE = 1500;

export function originOfPlace(level: Level, mentions: readonly Mention[]): Origin {
    if (level === 'belegt') return 'belegt';
    return mentions.every(({ year }) => year > LATE) ? 'zurueckgeschrieben' : 'erschlossen';
}

/** Lines are drawn after the map of 1846, unless traces in the ground prove them. */
export const originOfLine = (level: Level): Origin => (level === 'belegt' ? 'belegt' : 'zurueckgeschrieben');
