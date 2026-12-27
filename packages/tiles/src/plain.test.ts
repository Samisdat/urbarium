import { describe, expect, it } from 'vitest';

import { plainCells } from './plain.ts';

describe('plainCells', () => {
    it('takes low and level ground, not high ground and not the foot of a hill', () => {
        // One row: a plain, the foot of a hill, the hill, and level ground that lies high.
        expect(plainCells([40, 42, 41, 60, 90, 90, 90], 7, 1)).toEqual([true, true, false, false, false, false, false]);
    });

    it('looks north and south as well', () => {
        expect(plainCells([40, 40, 60], 1, 1)).toEqual([true, false, false]);
    });
});
