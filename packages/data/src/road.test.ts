import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';

const SOURCE =
    '---\ntitle: Test\nyear: 1893\nlicence: gemeinfrei\nkind: zeitquelle\nlink: https://example.org\ndied: 1900\n---\n';
const RIVER = JSON.stringify({
    type: 'Feature',
    properties: { name: 'Test', kind: 'bach', ground: 'tal', sources: ['test'], reason: 'Test' },
    geometry: {
        type: 'LineString',
        coordinates: [
            [364000, 5680000],
            [364100, 5680100],
        ],
    },
});

let root = '';
beforeEach(() => {
    root = join(mkdtempSync(join(tmpdir(), 'urbarium-')), 'data');
    for (const folder of ['sources', 'lines', 'roads']) mkdirSync(join(root, folder), { recursive: true });
    cpSync(new URL('../../../data/periods', import.meta.url), join(root, 'periods'), { recursive: true });
    mkdirSync(join(root, 'methods'));
    writeFileSync(
        join(root, 'methods/wald.md'),
        '---\ntitle: Wald\nsummary: Test\nsources: []\nadrs: []\n---\n\n# Wald\n'
    );
    for (const id of ['bork-1998', 'test']) writeFileSync(join(root, `sources/${id}.md`), SOURCE);
});
afterEach(() => rmSync(dirname(root), { recursive: true }));

describe('roads', () => {
    const ROAD_LINE = RIVER.replace('"bach"', '"strasse"').replace('"tal"', '"ueberrest"');
    const ROAD = `---
name: Teststraße
stretches:
  - name: Hof bis Bach
    courses:
      - lines: [teststrasse]
precision:
  '1065': { resolution: gebiet }
---

## Nennung 1065

- source: test
- page: 133

Eine Grenze folgt der Straße.
`;
    const OTHER = '      - { name: Über den Berg, sources: [test], reason: Test }\n';
    const disputed = ROAD.replace('precision:', `${OTHER}precision:`);
    const loadRoad = (road: string, line = ROAD_LINE) => {
        writeFileSync(join(root, 'roads/teststrasse.md'), road);
        writeFileSync(join(root, 'lines/teststrasse.geojson'), line);
        return loadDataset(root);
    };

    it('keeps existence and course apart and shows the weaker one', () => {
        const { lines, roads, errors } = loadRoad(ROAD);
        expect(errors).toEqual([]);
        expect(roads[0]).toMatchObject({ id: 'teststrasse', existence: { probability: 35, whenChecked: 70 } });
        expect(lines[0]).toMatchObject({
            road: 'teststrasse',
            existence: { probability: 35 },
            course: { probability: 100 },
            level: 'vermutet',
        });
    });

    it('never trusts one of two courses more than half', () => {
        const { lines, errors } = loadRoad(disputed);
        expect(errors).toEqual([]);
        expect(lines[0]?.course).toMatchObject({ probability: 50, whenChecked: 50 });
        expect(lines[0]?.course.reason).toContain('2 Verläufe');
    });

    it('counts a mention that only hints at the road by half', () => {
        const { roads, errors } = loadRoad(ROAD.replace('precision:', "indirect: ['1065']\nprecision:"));
        expect(errors).toEqual([]);
        expect(roads[0]?.existence.whenChecked).toBe(35);
    });

    it('leaves a path without a road alone', () => {
        writeFileSync(join(root, 'lines/testweg.geojson'), RIVER.replace('"bach"', '"weg"'));
        const { lines, errors } = loadDataset(root);
        expect(errors).toEqual([]);
        expect(lines[0]).toMatchObject({ road: undefined, existence: undefined });
    });

    it('needs a road for every line of that kind', () => {
        writeFileSync(join(root, 'lines/teststrasse.geojson'), ROAD_LINE);
        expect(loadDataset(root).errors[0]).toContain('data/roads');
    });

    it.each([
        ['a line that does not exist', ROAD.replace('[teststrasse]', '[fehlt]'), ROAD_LINE],
        ['a river as a course', ROAD, RIVER],
        ['a line that is used twice', ROAD.replace('[teststrasse]', '[teststrasse, teststrasse]'), ROAD_LINE],
        ['an unknown source of a mention', ROAD.replace('source: test', 'source: fehlt'), ROAD_LINE],
        ['an unknown source of a course', disputed.replace('[test]', '[fehlt]'), ROAD_LINE],
        ['a hint that is no mention', ROAD.replace('precision:', "indirect: ['1066']\nprecision:"), ROAD_LINE],
        ['a road without a mention', ROAD.slice(0, ROAD.indexOf('## Nennung')), ROAD_LINE],
        ['a mention without its precision', ROAD.replace("'1065'", "'1066'"), ROAD_LINE],
        ['a lord', ROAD.replace('- page: 133', '- page: 133\n- lord: stift'), ROAD_LINE],
        ['an unknown section', `${ROAD}\n## Verlauf\n\nText\n`, ROAD_LINE],
    ])('rejects %s', (_, road, line) => {
        expect(loadRoad(road, line).errors.length).toBeGreaterThan(0);
    });
});
