import { describe, expect, it } from 'vitest';

import { COVERAGE, EXTENT } from './extent.ts';
import { levelFor, tileBounds, tilesIn } from './tiles.ts';

describe('tile scheme (ADR 0007)', () => {
    it.each([
        [0, 1],
        [1, 4],
        [2, 16],
        [3, 64],
        [4, 225],
    ])('covers the whole square on level %i with %i tiles', (level, count) => {
        expect(tilesIn(EXTENT, level)).toHaveLength(count);
    });

    it('starts at the north-west corner', () => {
        expect(tileBounds({ level: 6, column: 0, row: 0 })).toEqual({
            west: 335_000,
            north: 5_703_000,
            east: 336_024,
            south: 5_701_976,
        });
    });

    it('finds exactly the tile whose bounds are given', () => {
        const tile = { level: 5, column: 13, row: 11 };
        expect(tilesIn(tileBounds(tile), 5)).toEqual([tile]);
    });

    it('covers the embroidered part with nine tiles on level 5', () => {
        expect(tilesIn(COVERAGE, 5)).toHaveLength(9);
    });

    it('picks finer levels when zooming in and stays inside the existing ones', () => {
        expect([100, 8, 4, 2, 1, 0.1].map(levelFor)).toEqual([0, 3, 4, 5, 6, 6]);
    });
});
