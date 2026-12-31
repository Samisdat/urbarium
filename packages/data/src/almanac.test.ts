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

test('text below the head is refused', () => {
    expect(() => read({ huehner: `${ENTRY.replace('RELATED', '')}Noch ein Satz.` })).toThrow('im Kopf');
});
