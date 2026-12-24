import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { originOfLine } from './origin.ts';

const { places, lines } = loadDataset(new URL('../../../daten', import.meta.url).pathname);
const originOf = (id: string) => places.find(place => place.id === id)?.origin;

describe('origin (ADR 0022)', () => {
    it('tells a hamlet of 1846 from a place with older sources', () => {
        expect(originOf('hahnenfurth')).toBe('zurueckgeschrieben');
        expect(['erschlossen', 'belegt']).toContain(originOf('hof-duessel'));
    });

    it('is belegt only together with the level', () => {
        for (const { level, origin } of [...places, ...lines]) expect(origin === 'belegt').toBe(level === 'belegt');
        expect(originOfLine('belegt')).toBe('belegt');
    });
});
