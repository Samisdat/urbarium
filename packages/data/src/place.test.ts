import { describe, expect, it } from 'vitest';

import { readPeriod } from './period.ts';
import { parsePlace } from './place.ts';

const PERIOD = readPeriod(new URL('../../../daten', import.meta.url).pathname);

const mention = (year: string) => `## Nennung ${year}\n\n- Quelle: test\n- Seite: 12\n\nDer Hof zahlt.\n`;
const place = (right: string, ...mentions: string[]) => `---
name: Testhof
art: hof
recht:
  - art: oberhof
    nennung: '${right}'
aussagen:
  lage:
    grund: bau
    quellen: [test]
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
