import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { loadDataset } from './load.ts';
import { parseProjection, referencesOfProjection } from './projection.ts';

const link = (sources: string) => `{ reason: Darum., sources: [${sources}] }`;
const write = (occurrence = link('karte'), body = '') =>
    `---\nname: Mühle\nplural: Mühlen\noccurrence: ${occurrence}\ndensity: ${link('')}\nplacement: ${link('bach')}\nappearance: ${link('')}\n---\n${body}`;

describe('parseProjection', () => {
    it('reads the chain of reasons and collects its sources', () => {
        const projection = parseProjection('muehle', write());
        expect(projection).toMatchObject({ id: 'muehle', name: 'Mühle', density: { sources: [] } });
        expect(referencesOfProjection(projection)).toEqual([
            { id: 'projections/muehle', source: 'karte' },
            { id: 'projections/muehle', source: 'bach' },
        ]);
    });

    it('refuses an occurrence without a source and text below the head', () => {
        expect(() => parseProjection('muehle', write(link('')))).toThrow('das Vorkommen braucht eine Quelle');
        expect(() => parseProjection('muehle', write(undefined, 'Text'))).toThrow('darunter kommt kein Text');
    });

    it('finds a source for everything in the data', () => {
        const { projections, errors } = loadDataset(resolve(import.meta.dirname, '../../../data'));
        expect(errors).toEqual([]);
        expect(projections.length).toBeGreaterThan(0);
    });
});
