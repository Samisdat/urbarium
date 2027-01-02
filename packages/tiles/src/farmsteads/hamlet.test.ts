import { describe, expect, it } from 'vitest';

import { clearOf, hamletsOf, landmarksOf, settlementText, wordFor } from './hamlet.ts';

const farm = (x: number, y: number, rank: 'bauer' | 'koetter' = 'bauer') => ({ x, y, rank, hectares: 10, way: 100 });

describe('hamlets', () => {
    it('join neighbours, but never grow wider than 600 m', () => {
        const row = [0, 250, 500, 750, 1000, 3000].map(x => farm(x, 0));
        const hamlets = hamletsOf(row);
        expect(hamlets.flat()).toHaveLength(6);
        for (const hamlet of hamlets) {
            const xs = hamlet.map(({ x }) => x);
            expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(600);
        }
        expect(hamlets).toContainEqual([farm(3000, 0)]);
    });

    it('are called farms as soon as one of them is', () => {
        expect(wordFor([farm(0, 0)])).toBe('Hof');
        expect(wordFor([farm(0, 0, 'koetter')])).toBe('Kotten');
        expect(wordFor([farm(0, 0, 'koetter'), farm(0, 0)])).toBe('Höfe');
    });

    it('move off a road, and stay where there is room', () => {
        const road = [
            { x: 0, y: -500 },
            { x: 0, y: 500 },
        ];
        const moved = clearOf({ x: 3, y: 0 }, [road]);
        expect(Math.abs(moved.x)).toBeGreaterThanOrEqual(25);
        expect(Math.hypot(moved.x - 3, moved.y)).toBeLessThan(40);
        expect(clearOf({ x: 80, y: 7 }, [road])).toEqual({ x: 80, y: 7 });
    });

    it('find their way by brooks close by and by villages, not by lines that only we know', () => {
        const at = (name: string) => ({
            name,
            points: [
                [0, 0],
                [100, 0],
            ],
        });
        const place = (name: string, kind: string) => ({ name, kind, east: 1000, north: 0 });
        const data = {
            lines: [at('Mettmanner Bach'), at('Mittlerer Zufluss des Mettmanner Bachs')],
            places: [place('Düssel', 'dorf'), place('Hof zu Düssel', 'hof'), place('St. Maximin', 'pfarrkirche')],
        } as unknown as Parameters<typeof landmarksOf>[1];
        expect(landmarksOf([{ x: 0, y: 50 }], data).map(({ words }) => words)).toEqual([
            'am Mettmanner Bach',
            'westlich von Düssel',
        ]);
    });

    it('write one reason for all houses of the same rank', () => {
        const text = settlementText('Höfe am Bach', [farm(1, 2), farm(3, 4), farm(5, 6, 'koetter')]);
        expect(text).toContain(
            'id: hoefe-am-bach-zweiter-hof\n    name: Zweiter Hof\n    at: [3, 4]\n    rank: *bauer'
        );
        expect(text.match(/rule: einzelhof/g)).toHaveLength(2);
        expect(text).not.toContain('placed');
    });

    it('say so when the lot put them there, and then 1846 is no reason', () => {
        const text = settlementText('Höfe am Bach', [farm(1, 2), farm(5, 6, 'koetter')], 'aufgegebene-hoefe-1303');
        expect(text.match(/lot: aufgegebene-hoefe-1303/g)).toHaveLength(1);
        expect(text).toContain('at: [5, 6]\n    placed: *placed');
        expect(text).not.toContain('1846 stand an dieser Stelle');
    });
});
