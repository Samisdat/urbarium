import type { Level } from './level.ts';
import type { Mention } from './mention.ts';
import type { Period } from './period.ts';
import type { Ground } from './statement.ts';

/** How something came onto the map, or why it is missing there (ADR 0022). */
export type Origin = 'belegt' | 'erschlossen' | 'zurueckgeschrieben' | 'hochgerechnet' | 'ergaenzt' | 'weggelassen';

export function originOfPlace(level: Level, mentions: readonly Mention[], { lateAfter }: Period): Origin {
    if (level === 'belegt') return 'belegt';
    return mentions.every(({ year }) => year > lateAfter) ? 'zurueckgeschrieben' : 'erschlossen';
}

/** Lines are drawn after the map of 1846, unless traces in the ground prove them or they follow research. */
export function originOfLine(level: Level, ground: Ground): Origin {
    if (level === 'belegt') return 'belegt';
    return ground === 'rekonstruktion' || ground === 'stationen' ? 'erschlossen' : 'zurueckgeschrieben';
}
