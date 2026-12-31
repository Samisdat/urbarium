import { describe, expect, it } from 'vitest';

import { namesWithRoom } from './labels.ts';

describe('namesWithRoom', () => {
    it('drops the later one of two names that cover each other', () => {
        const names = [
            { name: 'St. Maximin', spot: { left: 100, top: 100 } },
            { name: 'Hof zu Düssel', spot: { left: 150, top: 110 } },
            { name: 'Pfarrhof', spot: { left: 150, top: 140 } },
            { name: 'Kotten', spot: undefined },
        ];
        expect(namesWithRoom(names)).toEqual([true, false, true, false]);
        expect(namesWithRoom(names, true)).toEqual([true, false, false, false]);
    });
});
