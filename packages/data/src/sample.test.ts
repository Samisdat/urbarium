import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { entryList, parseRun, runFrame, runName } from './run.ts';
import { areaOfRun, draw, hasPassed, isOnSheet, sampleSize } from './sample.ts';
import { STEPS } from './steps.ts';

import type { Run } from './sample.ts';
import type { Entry } from './steps.ts';

const ROOT = resolve(import.meta.dirname, '../../..');
const entries: Entry[] = Array.from({ length: 200 }, (_, index) => ({
    id: `hof-${index}`,
    name: `Hof ${index}`,
    at: [364_000, 5_681_000],
    file: `data/places/hof-${index}.md`,
}));
const ids = (sample: readonly Entry[]) => sample.map(({ id }) => id);

/** Runs in the order given, each with its number of mistakes. */
const runs = (...results: [checked: number, mistakes: number][]): Run[] =>
    results.map(([checked, mistakes], index) => ({
        number: index + 1,
        area: `${300 + index * 10}-5680`,
        result: { checked, mistakes },
    }));

describe('draw', () => {
    it('gives the same entries for the same step and sheet, whatever the order of the files', () => {
        const sample = draw(entries, '11-hoefe-360-5680', 60);
        expect(sample).toHaveLength(60);
        expect(new Set(ids(sample)).size).toBe(60);
        expect(ids(draw(entries.toReversed(), '11-hoefe-360-5680', 60))).toEqual(ids(sample));
        expect(ids(draw(entries, '11-hoefe-360-5680-2', 60))).not.toEqual(ids(sample));
    });

    it('takes everything if there is less than the sample', () => {
        expect(ids(draw(entries.slice(0, 7), 'seed', 60)).sort()).toEqual(ids(entries.slice(0, 7)).sort());
    });

    it('keeps the sample when one entry is added, apart from at most one', () => {
        const before = new Set(ids(draw(entries.slice(1), 'seed', 60)));
        const after = ids(draw(entries, 'seed', 60));
        expect(after.filter(id => !before.has(id)).length).toBeLessThanOrEqual(1);
    });
});

describe('sampleSize', () => {
    it.each([
        ['starts at 60', runs(), 60],
        ['stays after one passed sheet', runs([60, 3]), 60],
        ['sinks after two in a row', runs([60, 0], [60, 3]), 40],
        ['sinks again after two more', runs([60, 0], [60, 0], [40, 2], [40, 0]), 30],
        ['ends at 20', runs(...Array.from({ length: 12 }, (): [number, number] => [20, 0])), 20],
        ['goes back to 60 after a failed sheet', runs([60, 0], [60, 0], [40, 3]), 60],
        ['needs the two in a row', runs([60, 0], [60, 4], [60, 0]), 60],
    ])('%s', (_, past, size) => {
        expect(sampleSize(past)).toBe(size);
    });

    it('goes by the number of the run and skips open ones', () => {
        const [first, second] = runs([60, 9], [60, 0]);
        const open: Run = { number: 4, area: '340-5680', result: undefined };
        const third: Run = { number: 3, area: '350-5680', result: { checked: 60, mistakes: 0 } };
        expect(sampleSize([open, third, second, first].filter(run => run !== undefined))).toBe(40);
    });

    it('allows 3 mistakes in 60 and the same share in smaller samples', () => {
        expect(hasPassed({ checked: 60, mistakes: 3 })).toBe(true);
        expect(hasPassed({ checked: 60, mistakes: 4 })).toBe(false);
        expect(hasPassed({ checked: 20, mistakes: 1 })).toBe(true);
        expect(hasPassed({ checked: 19, mistakes: 1 })).toBe(false);
    });
});

describe('sheets', () => {
    it('are named after their south-west corner', () => {
        expect(isOnSheet('360-5680', [364_330, 5_680_736])).toBe(true);
        expect(isOnSheet('360-5680', [364_330, 5_679_999])).toBe(false);
        expect(isOnSheet('360-5680', [370_000, 5_680_736])).toBe(false);
    });

    it('are needed exactly where a step runs sheet by sheet', () => {
        const [brooks, castles] = ['04-baeche', '07-burgen'].map(name => STEPS.find(({ id }) => id === name));
        if (brooks === undefined || castles === undefined) throw new Error('step missing');
        expect(areaOfRun(brooks, '360-5680')).toBe('360-5680');
        expect(areaOfRun(castles, undefined)).toBe('gesamt');
        expect(() => areaOfRun(brooks, undefined)).toThrow('je Blatt');
        expect(() => areaOfRun(brooks, '364-5680')).toThrow('je Blatt');
        expect(() => areaOfRun(castles, '360-5680')).toThrow('ganze Gebiet');
    });
});

describe('STEPS', () => {
    const data = loadDataset(resolve(ROOT, 'data'));

    it.each(STEPS)('$id follows its guide and finds existing files', ({ id, area, entries: entriesOf }) => {
        const guide = readFileSync(resolve(ROOT, `docs/steps/${id}.md`), 'utf8');
        expect(guide).toContain(area === 'sheet' ? '| Gebiet | Je Blatt' : '| Gebiet | Das ganze Gebiet');
        const found = entriesOf(data);
        expect(new Set(found.map(entry => entry.file + entry.id)).size).toBe(found.length);
        for (const { file } of found) expect(existsSync(resolve(ROOT, file)), file).toBe(true);
    });
});

describe('protocol', () => {
    const frame = runFrame({
        step: '10-doerfer',
        area: '360-5680',
        number: 3,
        seed: '10-doerfer-360-5680',
        date: '2027-01-02',
        commit: 'abc1234',
        sources: '1',
        drawn: 12,
        total: 12,
    });
    const filled = (checked: string, mistakes: string) =>
        frame.replace('- Geprüft:', `- Geprüft: ${checked}`).replace('- Fehler:', `- Fehler: ${mistakes}`);

    it('has every line that the overview of the steps asks for', () => {
        const [, template = ''] = readFileSync(resolve(ROOT, 'docs/steps/README.md'), 'utf8').split('```md\n');
        const names = (text: string) => [...text.matchAll(/^- ([^:]+):/gm)].map(([, name]) => name);
        expect(names(frame)).toEqual(names(template.split('```')[0] ?? ''));
    });

    it('is open until the result is filled in', () => {
        expect(parseRun(frame)).toEqual({ number: 3, area: '360-5680', result: undefined });
        expect(parseRun(filled('12', '1')).result).toEqual({ checked: 12, mistakes: 1 });
    });

    it('refuses half a result and numbers that cannot be', () => {
        expect(() => parseRun(filled('12', ''))).toThrow('gehören zusammen');
        expect(() => parseRun(filled('11', '0'))).toThrow('gezogen sind 12');
        expect(() => parseRun(filled('12', '13'))).toThrow('mehr Fehler');
        expect(() => parseRun(filled('alle', '0'))).toThrow('braucht eine Zahl');
    });

    it('gets a new name for the next run on the same sheet', () => {
        expect(runName('04-baeche', '360-5680', 1)).toBe('04-baeche-360-5680');
        expect(runName('04-baeche', '360-5680', 2)).toBe('04-baeche-360-5680-2');
    });

    it('lists lines as one card each', () => {
        const list = entryList('04-baeche-360-5680', [
            { id: 'bach', name: 'Bach', at: [364_000, 5_681_000], file: 'data/lines/bach.geojson', note: 'Grund.' },
        ]);
        expect(list).toContain('## Bach\n');
        expect(list).toContain('karte#364000,5681000,2.00');
    });
});
