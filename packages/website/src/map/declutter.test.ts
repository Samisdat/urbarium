import { describe, expect, it } from 'vitest';

import { visibleLabels, visibleMarkers } from './declutter.ts';

const village = { id: 'dorf', x: 100, y: 100, width: 50, height: 50, rank: 1, labelWidth: 40 };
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
});

describe('visibleLabels', () => {
    it('drops a name that would cover a neighbour, but keeps the more important one', () => {
        const below = { ...farm, x: 100, y: 146 };
        expect([...visibleLabels([village, below])]).toEqual(['hof']);
        const wide = { ...village, labelWidth: 80 };
        expect([...visibleLabels([wide, { ...farm, x: 160, labelWidth: 80 }])]).toEqual(['dorf']);
        expect(visibleLabels([village, { ...farm, x: 160 }]).size).toBe(2);
    });
});
