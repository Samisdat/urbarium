import { describe, expect, it } from 'vitest';

import { placeFarms } from './place.ts';

import type { Plot } from './place.ts';

/** One square kilometre of good ground in cells of one hectare, with poor ground in the east. */
const plots: Plot[] = Array.from({ length: 200 }, (_, index) => ({
    x: (index % 20) * 100 + 50,
    y: Math.floor(index / 20) * 100 + 50,
    hectares: 1,
    effort: index % 20 < 10 ? 0 : 1,
}));
const sites = [
    { x: 500, y: 500 },
    { x: 1500, y: 500 },
    { x: 100, y: 100 },
    { x: 700, y: 700 },
    { x: 1900, y: 900 },
];
const large = { rank: 'grosser-bauer', count: 1, hectares: 20 } as const;
const cottage = { rank: 'koetter', count: 1, hectares: 2 } as const;

describe('placeFarms', () => {
    it('gives the best ground to the large farm and puts the cottage next to it', () => {
        const { farms, empty } = placeFarms(sites, plots, [], [large, cottage]);
        expect(farms).toMatchObject([
            { x: 500, y: 500, rank: 'grosser-bauer', hectares: 20 },
            { x: 700, y: 700, rank: 'koetter', hectares: 2 },
        ]);
        expect(empty).toHaveLength(3);
    });

    it('gives no plot twice and leaves the land of those who are there already', () => {
        const village = { id: 'dorf', x: 500, y: 500, hectares: 30, owns: ({ x }: Plot) => x < 200 };
        const { farms, owners } = placeFarms(sites, plots, [village], [large]);
        expect(owners.filter(owner => owner === 0)).toHaveLength(30);
        expect(plots.every((plot, index) => plot.x >= 200 || owners[index] === 0)).toBe(true);
        expect(owners.filter(owner => owner === 1)).toHaveLength(20);
        expect(farms).not.toContainEqual(expect.objectContaining({ x: 500, y: 500 }));
    });

    it('sends the second cottager where hands are still missing, not to the same farm', () => {
        const small = { rank: 'bauer', count: 2, hectares: 10 } as const;
        const near = [
            { x: 250, y: 250 },
            { x: 250, y: 750 },
            { x: 350, y: 350 },
            { x: 400, y: 300 },
            { x: 350, y: 850 },
        ];
        const { farms } = placeFarms(near, plots, [], [small, { ...cottage, count: 2 }]);
        const cottages = farms.filter(({ rank }) => rank === 'koetter');
        expect(cottages.filter(({ y }) => y > 500)).toHaveLength(1);
    });

    it('places fewer farms when the land does not feed more', () => {
        const { farms } = placeFarms(sites, plots.slice(0, 25), [], [{ ...large, count: 3 }]);
        expect(farms.length).toBeLessThan(3);
    });

    it('does not depend on the order of the places', () => {
        const again = placeFarms(sites.toReversed(), plots, [], [large, cottage]);
        expect(again.farms).toEqual(placeFarms(sites, plots, [], [large, cottage]).farms);
    });
});
