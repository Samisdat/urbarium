import { describe, expect, it } from 'vitest';

import { readPeriod } from './period.ts';
import { parsePlace } from './place.ts';

const PERIOD = readPeriod(new URL('../../../daten', import.meta.url).pathname);

const mention = (year: string) => `## Nennung ${year}\n\n- Quelle: test\n- Seite: 12\n\nDer Hof zahlt.\n`;
const place = (right: string, ...mentions: string[]) =>
    placeWith(
        [...new Set(mentions.map(text => `  '${/\d+/.exec(text)?.[0]}': { raum: anlage }`))].join('\n'),
        right,
        mentions
    );
const placeWith = (precision: string, right: string, mentions: readonly string[]) => `---
name: Testhof
art: hof
recht:
  - art: oberhof
    nennung: '${right}'
aussagen:
  lage:
    grund: bau
    quellen: [test]
genauigkeit:
${precision}
---

## Lage

- Ost: 364429
- Nord: 5680777
- Stufe: belegt
- Begründung: Test

${mentions.join('\n')}`;
const rightsOf = (markdown: string) => parsePlace('testhof', markdown, () => false, PERIOD)?.rights ?? [];

describe('rights (ADR 0018)', () => {
    it('take the year from the mention', () => {
        const [right] = rightsOf(place('1300', mention('1300')));
        expect(right).toMatchObject({ kind: 'oberhof', when: '1300', statement: { probability: 45, whenChecked: 90 } });
    });

    it('need that mention, and exactly one', () => {
        expect(() => rightsOf(place('1299', mention('1300')))).toThrow('die Nennung 1299 gibt es nicht');
        const other = mention('1300').replace('Seite: 12', 'Seite: 13');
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
        const found = parse('um 1290: { von: 1276, bis: 1300, raum: ort }', 'um 1290');
        expect(found?.mentions[0]).toMatchObject({ year: 1290, from: 1276, to: 1300, resolution: 'ort' });
        expect(found?.resolution).toBe('ort');
    });

    it('ignores later sources when asking how close the sources of the time come', () => {
        const markdown = placeWith("  '1300': { raum: ort }\n  '1846': { raum: bau }", '1300', [
            mention('1300'),
            mention('1846'),
        ]);
        expect(parsePlace('testhof', markdown, () => false, PERIOD)?.resolution).toBe('ort');
    });

    it.each([
        ['a mention without an entry', "'1299': { raum: ort }", '1300', '1299 gibt es nicht'],
        ['a rough year without a span', 'um 1290: { raum: ort }', 'um 1290', 'von'],
        ['a span that misses the year', 'um 1290: { von: 1201, bis: 1250, raum: ort }', 'um 1290', 'dazwischen'],
        ['a span for an exact year', "'1300': { von: 1290, bis: 1310, raum: ort }", '1300', 'schon ein Jahr'],
    ])('rejects %s', (_, precision, title, message) => {
        expect(() => parse(precision, title)).toThrow(message);
    });
});
