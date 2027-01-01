import { expect, test } from 'vitest';

import { readAlmanac } from './almanac.ts';

const ENTRY = `---
name: Hühner
group: Vieh
kinds: [huhn]
summary: Klein und zäh.
sections:
  - title: Wozu?
    text: Für Fleisch und Eier.
    sources: [lexikon]
related: [RELATED]
---
`;

const read = (files: Record<string, string>) =>
    readAlmanac((folder, _, parse) =>
        folder === 'almanac' ? Object.entries(files).map(([id, text]) => parse(id, text)) : []
    );

test('an entry names its sources', () => {
    const { almanac, errors, references } = read({ huehner: ENTRY.replace('RELATED', '') });
    expect(almanac[0]).toMatchObject({ id: 'huehner', name: 'Hühner', kinds: ['huhn'] });
    expect(errors).toEqual([]);
    expect(references).toEqual([{ id: 'almanac/huehner', source: 'lexikon' }]);
});

test('a link into nothing and a thing explained twice are errors', () => {
    const { errors } = read({ huehner: ENTRY.replace('RELATED', 'drache'), hennen: ENTRY.replace('RELATED', '') });
    expect(errors).toEqual([
        'almanac/huehner: Eintrag „drache“ gibt es nicht',
        'almanac: „huhn“ erklären zwei Einträge',
    ]);
});

test('the speaker of a village leads to an entry that exists', () => {
    const village = `---
name: Düssel
place: duessel
people: 69
powers: []
speaker: { office: Honne, resident: hof-1, duty: Er ruft alle zusammen., entry: ENTRY, reason: Darum., sources: [lexikon] }
---
`;
    const errorsOf = (entry: string) =>
        readAlmanac((folder, _, parse) => [
            folder === 'almanac'
                ? parse('huehner', ENTRY.replace('RELATED', ''))
                : parse('duessel', village.replace('ENTRY', entry)),
        ]).errors;
    expect(errorsOf('huehner')).toEqual([]);
    expect(errorsOf('drache')).toEqual(['villages/duessel: Eintrag „drache“ gibt es nicht']);
});

test('text below the head is refused', () => {
    expect(() => read({ huehner: `${ENTRY.replace('RELATED', '')}Noch ein Satz.` })).toThrow('im Kopf');
});
