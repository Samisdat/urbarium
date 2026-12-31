import { describe, expect, it } from 'vitest';

import { farmlandOf } from './farmland.ts';

import type { Furlong } from '@urbarium/scene';

describe('farmlandOf', () => {
    it('adds up the strips of every farm of the village', () => {
        const alone: Furlong = {
            id: 'eigen-1',
            field: 'brache',
            corners: [
                [0, 0],
                [200, 0],
                [200, 50],
                [0, 50],
            ],
            angle: 0,
            strips: 2,
            states: [],
        };
        const shared = { ...alone, owners: ['hof-a', 'hof-b'] };
        const land = farmlandOf([shared, shared, alone]);
        expect(land['hof-a']).toContain('2 Streifen');
        expect(land['hof-a']).toContain('etwa 1 ha');
        expect(Object.keys(land)).toEqual(['hof-a', 'hof-b']);
    });
});
