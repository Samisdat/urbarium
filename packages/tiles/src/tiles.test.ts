import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { fingerprint, FINGERPRINT_FILE, HEIGHTS_FILE } from './fingerprint.ts';
import { loadTerrain } from './heights.ts';
import { stitchesFor } from './stitches.ts';

describe('tiles', () => {
    it('are up to date (otherwise run: pnpm --filter @urbarium/tiles render)', () => {
        expect(readFileSync(FINGERPRINT_FILE, 'utf8').trim()).toBe(fingerprint());
    });

    it('continue their stitches across the tile edge', async () => {
        const terrain = await loadTerrain(HEIGHTS_FILE);
        const left = stitchesFor({ level: 5, column: 13, row: 11 }, terrain);
        const right = stitchesFor({ level: 5, column: 14, row: 11 }, terrain);

        const nearEdge = left.filter(({ x }) => x > 1010 && x < 1038);
        expect(nearEdge.length).toBeGreaterThan(50);
        for (const stitch of nearEdge) {
            const twin = right.find(
                ({ x, y }) => Math.abs(x + 1024 - stitch.x) < 1e-6 && Math.abs(y - stitch.y) < 1e-6
            );
            expect(twin?.dx).toBeCloseTo(stitch.dx);
            expect(twin?.yarn).toBe(stitch.yarn);
        }
    });
});
