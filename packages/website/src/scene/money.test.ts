import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene } from '@urbarium/scene/load';
import { expect, test } from 'vitest';

import { moneyOf } from './money.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');

test('the card of the knights says who pays them and what a warhorse costs', () => {
    const { purses } = loadDataset(DATA);
    const names = { 'grafen-von-berg': 'Grafen von Berg' };
    const lines = moneyOf(loadScene(DATA, 'duessel'), purses, names)['haus-duessel'];
    expect(lines?.[0]).toContain('Gezahlt von: Grafen von Berg');
    expect(lines?.[2]).toContain('Streitross');
});
