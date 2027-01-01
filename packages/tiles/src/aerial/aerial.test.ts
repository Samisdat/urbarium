import { readFileSync } from 'node:fs';

import { loadScene } from '@urbarium/scene/load';
import { describe, expect, it } from 'vitest';

import { DATA_DIR } from '../fingerprint.ts';
import { AERIAL_FINGERPRINT, aerialFingerprint } from './files.ts';
import { numbersFor } from './numbers.ts';

describe('aerial view', () => {
    it('is up to date (otherwise run: pnpm --filter @urbarium/tiles aerial)', () => {
        expect(readFileSync(AERIAL_FINGERPRINT, 'utf8').trim()).toBe(aerialFingerprint());
    });

    it('hands over exactly as many numbers as its head announces', () => {
        const scene = loadScene(DATA_DIR, 'duessel');
        const terrain = {
            heights: Array.from({ length: 6 }, () => 100),
            width: 3,
            height: 2,
            softness: 1,
            positionOf: (column: number, row: number): [number, number] => [column * 16, -row * 16],
        };
        const numbers = numbersFor(scene, { west: 0, east: 64, south: 0, north: 32 }, 0.5, terrain);
        const [width, height, , , metres] = numbers;
        expect([width, height, metres]).toEqual([128, 64, 0.5]);
        const [roads = 0, patches = 0, houses = 0, trees = 0, walls = 0, furlongs = 0, grounds = 0] = numbers.slice(
            10,
            17
        );
        expect(numbers).toHaveLength(
            17 + 6 + 7 * roads + 7 * patches + 10 * houses + 5 * trees + 7 * walls + furlongs + grounds
        );
        expect(houses).toBeGreaterThan(30);
        expect(numbers.every(Number.isFinite)).toBe(true);
        // The renderer draws the graves of the scene and none of its own.
        const first = 17 + 6 + 7 * roads;
        const kinds = Array.from({ length: patches }, (_, index) => numbers[first + 7 * index]);
        const graves = scene.parts.flatMap(({ things }) => things).filter(({ kind }) => kind === 'grab');
        expect(kinds.filter(kind => kind === 15)).toHaveLength(graves.length);
    });
});
