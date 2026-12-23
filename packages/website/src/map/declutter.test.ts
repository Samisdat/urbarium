import { describe, expect, it } from 'vitest';

import { spread, visibleLabels, visibleMarkers } from './declutter.ts';

const village = { id: 'dorf', x: 100, y: 100, width: 50, height: 50, rank: 1, labelWidth: 40, labelHeight: 24 };
const farm = { ...village, id: 'hof', x: 120, rank: 5 };

describe('visibleMarkers', () => {
    it('keeps the more important of two that cover each other, in any order', () => {
        expect([...visibleMarkers([farm, village])]).toEqual(['dorf']);
        expect([...visibleMarkers([village, farm])]).toEqual(['dorf']);
    });

    it('keeps both when only their edges touch', () => {
        expect(visibleMarkers([village, { ...farm, x: 142 }]).size).toBe(2);
    });

    it('is not hidden by a marker that is hidden itself', () => {
        const behind = { ...farm, id: 'muehle', x: 150, rank: 9 };
        expect([...visibleMarkers([village, farm, behind])]).toEqual(['dorf', 'muehle']);
    });

    it('hides a marker below the name of the selected one', () => {
        const selected = { ...village, rank: -1, labelWidth: 160 };
        const covered = { ...farm, x: 40, y: 145 };
        expect([...visibleMarkers([selected, covered])]).toEqual(['dorf']);
        expect(visibleMarkers([village, covered]).size).toBe(2);
    });
});

describe('spread', () => {
    it('puts neighbours side by side in their order from west to east', () => {
        const church = { ...village, id: 'kirche', x: 110, rank: 3 };
        const result = spread([farm, church, village]);
        expect(result.map(({ id }) => id)).toEqual(['dorf', 'kirche', 'hof']);
        expect(visibleMarkers(result).size).toBe(3);
    });

    it('leaves a marker alone that has room', () => {
        expect(spread([village, { ...farm, x: 300 }]).map(({ x }) => x)).toEqual([100, 300]);
    });

    it('never moves a marker further than its limit', () => {
        const crowd = Array.from({ length: 9 }, (_, index) => ({ ...village, id: `ort-${index}` }));
        for (const { x } of spread(crowd)) expect(Math.abs(x - 100)).toBeLessThanOrEqual(90);
    });
});

describe('visibleLabels', () => {
    it('drops a name that would cover a neighbour, but keeps the more important one', () => {
        const below = { ...farm, x: 100, y: 146 };
        expect([...visibleLabels([village, below])]).toEqual(['hof']);
        const wide = { ...village, labelWidth: 80 };
        expect([...visibleLabels([wide, { ...farm, x: 160, labelWidth: 80 }])]).toEqual(['dorf']);
        expect(visibleLabels([village, { ...farm, x: 160 }]).size).toBe(2);
    });

    it('always names the selected marker', () => {
        const selected = { ...village, rank: -1, labelWidth: 200 };
        expect(visibleLabels([selected, { ...farm, x: 150, y: 130 }]).has('dorf')).toBe(true);
    });
});
