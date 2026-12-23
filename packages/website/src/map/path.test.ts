import { expect, it } from 'vitest';

import { smoothPath } from './path.ts';

it('stays straight through points on a line', () => {
    expect(
        smoothPath([
            { x: 0, y: 0 },
            { x: 30, y: 0 },
            { x: 60, y: 0 },
        ])
    ).toBe('M0 0C5 0 20 0 30 0C40 0 55 0 60 0');
});

it('copes with too few points', () => {
    expect(smoothPath([])).toBe('');
    expect(smoothPath([{ x: 1, y: 2 }])).toBe('M1 2');
});
