import { describe, expect, it } from 'vitest';

import { readPeriod } from './period.ts';
import { parsePlace } from './place.ts';

const PERIOD = readPeriod(new URL('../../../data', import.meta.url).pathname);

const mention = (year: string) => `## Nennung ${year}\n\n- source: test\n- page: 12\n\nDer Hof zahlt.\n`;
const place = (right: string, ...mentions: string[]) =>
    placeWith(
        [...new Set(mentions.map(text => `  '${/\d+/.exec(text)?.[0]}': { resolution: anlage }`))].join('\n'),
        right,
        mentions
    );
const placeWith = (precision: string, right: string, mentions: readonly string[]) => `---
name: Testhof
kind: hof
rights:
  - kind: oberhof
    mention: '${right}'
statements:
  position:
    ground: bau
    sources: [test]
precision:
${precision}
---

## Lage

- east: 364429
- north: 5680777
- level: belegt
- reason: Test

${mentions.join('\n')}`;
const rightsOf = (markdown: string) => parsePlace('testhof', markdown, () => false, PERIOD)?.rights ?? [];

const town = (kind: string, right: string) =>
    place('1276', mention('1276')).replace('kind: hof', kind).replace('kind: oberhof', `kind: ${right}`);
const since = (year: number) => `kind:
  - value: dorf
    valid: { until: ${year}, reason: Test }
  - value: stadt
    valid: { from: ${year}, reason: Test }`;

describe('towns (ADR 0026)', () => {
    const kindOf = (markdown: string) => parsePlace('testhof', markdown, () => false, PERIOD)?.kind;

    it('are villages until they get their right', () => {
        expect(kindOf(town(since(1276), 'stadt'))).toBe('stadt');
        expect(kindOf(town(since(1310), 'stadt'))).toBe('dorf');
    });

    it('need the right and a year', () => {
        const together = 'gehören zusammen';
        expect(() => kindOf(town(since(1276), 'oberhof'))).toThrow(together);
        expect(() => kindOf(town('kind: dorf', 'stadt'))).toThrow(together);
        expect(() => kindOf(town('kind: stadt', 'stadt'))).toThrow(together);
    });
});

describe('ruins (ADR 0026)', () => {
    it.each([
        [1288, 'ruine'],
        [1300, 'ruine'],
        [1301, 'burg'],
    ])('a castle destroyed in %i is a %s on the map of 1300', (year, kind) => {
        const kinds = `kind:
  - value: burg
    valid: { until: ${year}, reason: Test }
  - value: ruine
    valid: { from: ${year}, reason: Test }`;
        const castle = place('1276', mention('1276')).replace('kind: hof', kinds);
        expect(parsePlace('testhof', castle, () => false, PERIOD)?.kind).toBe(kind);
    });
});

describe('rights (ADR 0018)', () => {
    it('take the year from the mention', () => {
        const [right] = rightsOf(place('1300', mention('1300')));
        expect(right).toMatchObject({ kind: 'oberhof', when: '1300', statement: { probability: 45, whenChecked: 90 } });
    });

    it('need that mention, and exactly one', () => {
        expect(() => rightsOf(place('1299', mention('1300')))).toThrow('die Nennung 1299 gibt es nicht');
        const other = mention('1300').replace('page: 12', 'page: 13');
        expect(() => rightsOf(place('1300', mention('1300'), other))).toThrow('nicht eindeutig');
    });

    it('leave out a right that came later', () => {
        expect(rightsOf(place('1400', mention('1400')))).toEqual([]);
    });
});

describe('precision (ADR 0025)', () => {
    const parse = (precision: string, title: string) =>
        parsePlace('testhof', placeWith(`  ${precision}`, title, [mention(title)]), () => false, PERIOD);

    it('keeps the span and the closest place a source names', () => {
        const found = parse('um 1290: { from: 1276, to: 1300, resolution: ort }', 'um 1290');
        expect(found?.mentions[0]).toMatchObject({ year: 1290, from: 1276, to: 1300, resolution: 'ort' });
        expect(found?.resolution).toBe('ort');
    });

    it('ignores later sources when asking how close the sources of the time come', () => {
        const markdown = placeWith("  '1300': { resolution: ort }\n  '1846': { resolution: bau }", '1300', [
            mention('1300'),
            mention('1846'),
        ]);
        expect(parsePlace('testhof', markdown, () => false, PERIOD)?.resolution).toBe('ort');
    });

    it.each([
        ['a mention without an entry', "'1299': { resolution: ort }", '1300', '1299 gibt es nicht'],
        ['a rough year without a span', 'um 1290: { resolution: ort }', 'um 1290', 'from'],
        ['a span that misses the year', 'um 1290: { from: 1201, to: 1250, resolution: ort }', 'um 1290', 'dazwischen'],
        ['a span for an exact year', "'1300': { from: 1290, to: 1310, resolution: ort }", '1300', 'schon ein Jahr'],
    ])('rejects %s', (_, precision, title, message) => {
        expect(() => parse(precision, title)).toThrow(message);
    });
});
