import { blake3 } from '@noble/hashes/blake3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';

import type { Entry, Step } from './steps.ts';

/** How many entries are drawn, from the first sheets to the later ones (docs/steps/README.md). */
const SIZES = [60, 40, 30, 20] as const;
/** So many sheets have to pass in a row before fewer entries are drawn. */
const PASSES = 2;
/** At most 3 mistakes in 60. */
const TOLERATED = 3 / 60;

const SHEET = 10_000;

/** What the protocol of a run says about its sample. */
export interface Run {
    /** Counts all runs of a step, so their order never depends on dates. */
    number: number;
    area: string;
    /** Undefined as long as nobody has filled in the result. */
    result: { checked: number; mistakes: number } | undefined;
}

export const hasPassed = ({ checked, mistakes }: NonNullable<Run['result']>): boolean =>
    mistakes <= Math.floor(checked * TOLERATED);

/** The size for the next run. Two sheets that pass in a row lower it by one stage, one that fails starts again at 60. */
export function sampleSize(runs: readonly Run[]): number {
    let passes = 0;
    for (const { result } of runs.toSorted((a, b) => a.number - b.number)) {
        if (result !== undefined) passes = hasPassed(result) ? passes + 1 : 0;
    }
    return SIZES[Math.min(SIZES.length - 1, Math.floor(passes / PASSES))] ?? SIZES[0];
}

/** "360-5680" is the square of 10 km that begins at east 360 000 and north 5 680 000. */
export function isOnSheet(sheet: string, [east, north]: readonly [number, number]): boolean {
    const [column, row] = sheet.split('-').map(Number);
    return Math.floor(east / SHEET) * 10 === column && Math.floor(north / SHEET) * 10 === row;
}

/** Where the sample is taken from: the name of a sheet, or "gesamt". */
export function areaOfRun({ id, area }: Step, sheet: string | undefined): string {
    if (area === 'whole') {
        if (sheet !== undefined) throw new Error(`${id} läuft für das ganze Gebiet, nicht je Blatt`);
        return 'gesamt';
    }
    if (sheet === undefined || !/^\d{2}0-\d{3}0$/.test(sheet)) {
        throw new Error(`${id} läuft je Blatt, zum Beispiel 360-5680`);
    }
    return sheet;
}

/**
 * Draws without chance: every entry gets a number from the seed and its own id, and the lowest ones are taken. The order
 * of the files has no influence, and a new entry only pushes out one other.
 */
export function draw(entries: readonly Entry[], seed: string, size: number): Entry[] {
    const rank = ({ file, id }: Entry) => bytesToHex(blake3(utf8ToBytes(`${seed}\0${file}\0${id}`)));
    return entries
        .map(entry => ({ entry, key: rank(entry) }))
        .sort((a, b) => (a.key < b.key ? -1 : 1))
        .slice(0, size)
        .map(({ entry }) => entry);
}
