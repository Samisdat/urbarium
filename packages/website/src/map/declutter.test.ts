import { expect, it } from 'vitest';

import { visibleLabels, visibleMarkers } from './declutter.ts';

const village = { id: 'dorf', x: 100, y: 100, rank: 1, labelWidth: 40 };
const farm = { id: 'hof', x: 120, y: 100, rank: 5, labelWidth: 40 };

it('keeps the more important of two markers that are too close, in any order', () => {
    expect([...visibleMarkers([farm, village], 44)]).toEqual(['dorf']);
    expect([...visibleMarkers([village, farm], 44)]).toEqual(['dorf']);
});

it('keeps both once they are far enough apart', () => {
    expect(visibleMarkers([village, { ...farm, x: 144 }], 44).size).toBe(2);
});

it('is not hidden by a marker that is hidden itself', () => {
    const behind = { id: 'muehle', x: 150, y: 100, rank: 9, labelWidth: 40 };
    expect([...visibleMarkers([village, farm, behind], 44)]).toEqual(['dorf', 'muehle']);
});

it('drops a name that would cover a neighbour, but keeps the more important one', () => {
    const wide = (marker: typeof farm, labelWidth: number) => ({ ...marker, labelWidth });
    const below = { ...farm, x: 100, y: 146 };
    expect([...visibleLabels([wide(village, 60), wide(below, 60)], 44)]).toEqual(['hof']);
    expect([...visibleLabels([wide(village, 80), wide({ ...farm, x: 160 }, 80)], 44)]).toEqual(['dorf']);
    expect(visibleLabels([wide(village, 40), wide({ ...farm, x: 160 }, 40)], 44).size).toBe(2);
});

it('always names the selected marker', () => {
    const selected = { ...village, rank: -1, labelWidth: 200 };
    expect(visibleLabels([selected, { ...farm, x: 150, y: 130, labelWidth: 40 }], 44).has('dorf')).toBe(true);
});

it('hides a marker below the name of the selected one', () => {
    const selected = { ...village, rank: -1, labelWidth: 160 };
    const covered = { ...farm, x: 40, y: 125 };
    expect([...visibleMarkers([selected, covered], 44)]).toEqual(['dorf']);
    expect(visibleMarkers([village, covered], 44).size).toBe(2);
});
