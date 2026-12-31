import { describe, expect, it } from 'vitest';

import { parseSaint } from './feast.ts';
import { readPeriod } from './period.ts';
import { parsePlace } from './place.ts';

const PERIOD = readPeriod(new URL('../../../data', import.meta.url).pathname);
const SAINTS = [parseSaint('maximin', '---\nname: Maximin\nday: 29. Mai\nsources: [kalender]\n---\n')];

const PATRON_HEAD = '  patron:\n    ground: spaeter\n    sources: [buch]\n';
const PATRON = '## Patron\n\n- saints: maximin\n- reason: Erst 1894 genannt.\n- link: https://example.org/patron\n';
const FAIR_HEAD = '  dedication:\n    ground: inschrift\n    sources: [stein]\n';
const FAIR = '## Kirchweih\n\n- day: 4. August\n- reason: Nach dem Weihestein.\n';

const church = (head: string, ...sections: string[]) => `---
name: Testkirche
kind: pfarrkirche
statements:
  position:
    ground: bau
    sources: [test]
${head}precision:
  '1300': { resolution: bau }
---

## Lage

- east: 364429
- north: 5680777
- level: belegt
- reason: Test

${sections.join('\n')}
## Nennung 1300

- source: test
- page: 12

Die Kirche steht.
`;
const parse = (markdown: string, isVerified = (_section: string) => true, saints = SAINTS) =>
    parsePlace('testkirche', markdown, isVerified, PERIOD, saints);

describe('the feast of a church (ADR 0042)', () => {
    it('falls on the day of the patron when nobody knows the dedication', () => {
        const place = parse(church(PATRON_HEAD, PATRON));
        expect(place?.patron).toMatchObject({
            name: 'Maximin',
            statement: { probability: 60, references: [{ source: 'buch', link: 'https://example.org/patron' }] },
        });
        expect(place?.fair).toMatchObject({
            day: '29. Mai',
            year: 1303,
            weekday: 'Mittwoch',
            afterEaster: 52,
            statement: { probability: 30, references: [{ source: 'buch' }, { source: 'kalender' }] },
        });
        expect(place?.fair?.reason).toContain('Angenommen');
    });

    it('falls on the day of the dedication when a source gives it', () => {
        const place = parse(church(PATRON_HEAD + FAIR_HEAD, PATRON, FAIR));
        expect(place?.patron?.name).toBe('Maximin');
        expect(place?.fair).toMatchObject({
            day: '4. August',
            reason: 'Nach dem Weihestein.',
            statement: { probability: 80 },
        });
        expect(parse(church(FAIR_HEAD, FAIR))).toMatchObject({ patron: undefined, fair: { day: '4. August' } });
    });

    it('counts half until somebody checked its section', () => {
        const place = parse(church(PATRON_HEAD, PATRON), section => !section.startsWith('## Patron'));
        expect(place?.patron?.statement.probability).toBe(30);
        expect(place?.fair?.statement.probability).toBe(15);
    });

    it('is missing where nobody knows the patron', () => {
        expect(parse(church(''))).toMatchObject({ patron: undefined, fair: undefined });
    });

    it('needs section and statement together, and a known saint', () => {
        expect(() => parse(church(PATRON_HEAD))).toThrow('zu „Patron“ gehört');
        expect(() => parse(church('', PATRON))).toThrow('zu „Patron“ gehört');
        expect(() => parse(church(FAIR_HEAD))).toThrow('zu „Kirchweih“ gehört');
        expect(() => parse(church('', FAIR))).toThrow('zu „Kirchweih“ gehört');
        expect(() => parse(church(PATRON_HEAD, PATRON.replace('maximin', 'unbekannt')))).toThrow(
            'fehlt in data/saints'
        );
    });
});
