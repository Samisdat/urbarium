import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readModel } from './model.ts';

const FILES = ['goods', 'needs', 'activities', 'ranks', 'customs'];
let root = '';
beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'urbarium-'));
    for (const name of FILES) {
        cpSync(new URL(`../../../data/${name}.json`, import.meta.url), join(root, `${name}.json`));
    }
});
afterEach(() => rmSync(root, { recursive: true }));

/** Replaces a piece of a file and says what is wrong with it then. */
function errorsWith(name: string, from: string, to: string): string[] {
    const file = join(root, `${name}.json`);
    const text = readFileSync(file, 'utf8');
    expect(text).toContain(from);
    writeFileSync(file, text.replace(from, to));
    return readModel(root).errors;
}

describe('readModel', () => {
    it('accepts the files of the map and lists their sources', () => {
        const { errors, references } = readModel(root);
        expect(errors).toEqual([]);
        expect(references).toContainEqual({ id: 'needs.json', source: 'schofield-2023' });
    });

    it('wants to know for every number what it rests on', () => {
        expect(errorsWith('customs', '"basis": "annahme",', '').join()).toContain('basis');
    });

    it('refuses a good that nobody has listed', () => {
        expect(errorsWith('needs', '"korn": 250', '"wachs": 250').join()).toContain('steht nicht in goods.json');
        expect(errorsWith('goods', '"kind": "malz"', '"kind": "bier"').join()).toContain('bier');
    });

    it('refuses a good year that brings less than a middling one', () => {
        expect(errorsWith('activities', '"gut": 5', '"gut": 2').join()).toContain('ein gutes Jahr bringt mehr');
    });
});
