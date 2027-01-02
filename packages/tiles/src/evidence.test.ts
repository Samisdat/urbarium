import { loadDataset } from '@urbarium/data';
import { COVERAGE } from '@urbarium/grid';
import { describe, expect, it } from 'vitest';

import { DATA_DIR, HEIGHTS_FILE, SOIL_FILE } from './fingerprint.ts';
import { loadTerrain } from './heights.ts';
import { estimateLandUse, sharesOf } from './landuse.ts';
import { loadSoil } from './soil-hints.ts';

import type { LandUse } from './landuse.ts';
import type { ActivityFinding, Findings, UsageFinding } from '@urbarium/data';

const terrain = await loadTerrain(HEIGHTS_FILE);
const soil = await loadSoil(SOIL_FILE);
const data = loadDataset(DATA_DIR);
const estimate = (findings: Partial<Findings>) =>
    estimateLandUse(terrain, soil, { ...data, findings: { usages: [], activities: [], ...findings } }, COVERAGE);
const sharesIn = (land: LandUse) => sharesOf([{ area: COVERAGE, land }]);
const before = estimate({});

/** Invented on purpose, in the middle of the Osterholz. Never copy this into data/. */
const OSTERHOLZ = { east: 363_600, north: 5_677_700 };
const orchard: UsageFinding = {
    ...OSTERHOLZ,
    id: 'obstwiese',
    name: 'Obstwiese',
    level: 'belegt',
    usage: 'obst',
    excluded: false,
    radius: 100,
};
const horses: ActivityFinding = {
    id: 'pferde',
    name: 'Pferde',
    east: 362_385,
    north: 5_678_897,
    level: 'vermutet',
    rule: {
        id: 'pferdezucht',
        name: 'Pferdezucht',
        usage: 'weide',
        hectares: 20,
        radius: 1000,
        sources: [],
        method: 'taetigkeiten',
    },
};

function around(land: LandUse, spot: { east: number; north: number }, radius: number) {
    return land.uses.flatMap((use, index) => {
        const east = 359_576 + ((index % land.columns) + 0.5) * land.cell;
        const north = 5_682_520 - (Math.floor(index / land.columns) + 0.5) * land.cell;
        const near = Math.hypot(east - spot.east, north - spot.north) <= radius;
        return near ? [{ use, reason: land.reasons[index] }] : [];
    });
}

describe('a settled finding', () => {
    it('replaces the wood at its spot and keeps the total share of woods', () => {
        expect(around(before, OSTERHOLZ, 100).every(({ use }) => use === 'wood')).toBe(true);
        const after = estimate({ usages: [orchard] });
        for (const cell of around(after, OSTERHOLZ, 100)) {
            expect(cell).toEqual({ use: 'orchard', reason: 'befund:obstwiese' });
        }
        expect(sharesIn(after).wood).toBeCloseTo(sharesIn(before).wood, 3);
    });

    it('can also rule a use out', () => {
        const after = estimate({ usages: [{ ...orchard, usage: 'wald', excluded: true }] });
        expect(around(after, OSTERHOLZ, 100).some(({ use }) => use === 'wood')).toBe(false);
    });

    it('leaves other woods alone when it only rules out a coppice', () => {
        const after = estimate({ usages: [{ ...orchard, usage: 'niederwald', excluded: true }] });
        expect(after.uses).toEqual(before.uses);
    });

    it('beats a rule', () => {
        const field: UsageFinding = { ...orchard, ...horses, usage: 'acker', level: 'belegt', radius: 200 };
        const after = estimate({ usages: [field], activities: [horses] });
        expect(around(after, horses, 200).every(({ use }) => use === 'arable')).toBe(true);
    });
});

describe('an unsettled finding', () => {
    it('does not beat an old wood on its own', () => {
        const after = estimate({ usages: [{ ...orchard, level: 'vermutet' }] });
        expect(around(after, OSTERHOLZ, 100).every(({ use }) => use === 'wood')).toBe(true);
    });

    it('decides where the model has no opinion', () => {
        const index = before.uses.indexOf('pasture');
        const spot = { east: 359_576 + ((index % before.columns) + 0.5) * 32, north: 5_682_504 };
        const after = estimate({ usages: [{ ...orchard, ...spot, level: 'vermutet', radius: 20 }] });
        expect(after.uses[index]).toBe('orchard');
    });
});

describe('an activity', () => {
    it('gets the pasture it needs close by, with the reason', () => {
        const after = estimate({ activities: [horses] });
        const reserved = around(after, horses, 1000).filter(({ reason }) => reason?.startsWith('regel:') === true);
        expect(reserved.length * 0.1024).toBeCloseTo(20, 0);
        expect(reserved.every(({ use }) => use === 'pasture')).toBe(true);
        expect(sharesIn(after).arable).toBeCloseTo(sharesIn(before).arable, 3);
    });

    it('takes its charcoal from woods and keeps their total share', () => {
        const rule = { ...horses.rule, id: 'eisenverhuettung', usage: 'niederwald' as const, hectares: 8 };
        const after = estimate({ activities: [{ ...horses, ...OSTERHOLZ, rule }] });
        const reserved = after.uses.flatMap((use, index) =>
            after.reasons[index]?.startsWith('regel:eisen') === true ? [{ use, was: before.uses[index] }] : []
        );
        expect(reserved.length * 0.1024).toBeCloseTo(8, 0);
        expect(reserved.every(({ use, was }) => use === 'wood' && was === 'wood')).toBe(true);
        expect(sharesIn(after).wood).toBeCloseTo(sharesIn(before).wood, 3);
    });
});
