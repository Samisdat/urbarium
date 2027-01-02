import type { Box, Rank, ThingKind } from './thing.ts';

type Spot = readonly [u: number, v: number];

interface Common {
    kind: ThingKind;
    /** How often a farm of this rank has it, 1 for always. */
    chance?: number;
    count?: number;
    /** Does not move aside. */
    fixed?: boolean;
    season?: { from: string; until: string };
    /** Metres around the spot in which it may stand. */
    stray?: number;
}
interface Fence extends Common {
    line: readonly Spot[];
    width: number;
    height: number;
}
type Turned = { at: Spot; turn?: number | 'any' } & Common;
type Solid = Turned & Pick<Box, 'size'> & Partial<Pick<Box, 'height' | 'ridge' | 'hip' | 'roof' | 'wall'>>;
type Round = Turned & { radius: number; height?: number };
export type Item = Fence | Solid | Round;

const house = (
    kind: ThingKind,
    at: Spot,
    size: [number, number],
    [height, ridge]: [number, number],
    turn = 0,
    hip = 0.55
): Solid => ({ kind, at, size, height, ridge, turn, hip, roof: 'stroh', wall: 'lehm', fixed: true });

const shed = (at: Spot, size: [number, number], turn: number): Solid => ({
    ...house('schuppen', at, size, [1, 2.1], turn, 0.7),
    wall: 'holz',
});
const garden = (at: Spot, size: [number, number], turn = 0): Solid => ({ kind: 'garten', at, size, turn, fixed: true });
const yard = (at: Spot, size: [number, number]): Solid => ({ kind: 'hofplatz', at, size, fixed: true });
const fence = (line: readonly Spot[]): Fence => ({ kind: 'zaun', line, width: 0.3, height: 1.1, fixed: true });

const orchard = (...spots: Spot[]): Item[] =>
    spots.map(at => ({ kind: 'obstbaum', at, radius: 1.8, height: 4.5, stray: 0.6 }));
const tree = (at: Spot, radius: number, height: number, chance = 1): Item => ({
    kind: 'baum',
    at,
    radius,
    height,
    chance,
});
const dung = (at: Spot, radius: number): Item => ({ kind: 'misthaufen', at, radius, height: radius * 0.7 });
const well = (at: Spot, chance = 1): Item => ({ kind: 'brunnen', at, radius: 0.9, height: 0.8, chance });
const oven = (at: Spot, chance = 1): Item => ({ kind: 'backofen', at, radius: 1.2, height: 1.3, chance });
const hives = (at: Spot, chance = 1): Item => ({ kind: 'bienenstand', at, radius: 0.9, height: 0.9, chance });
const cart = (at: Spot, turn: number, chance = 1): Item => ({
    kind: 'karren',
    at,
    size: [3, 1.7],
    height: 1.2,
    turn,
    chance,
});
const wood = (at: Spot, turn = 0): Item => ({ kind: 'holzstapel', at, size: [3, 1], height: 1.1, turn });
const beast = (kind: ThingKind, at: Spot, length: number, height: number, chance = 1): Item => ({
    kind,
    at,
    size: [length, length * 0.36],
    height,
    turn: 'any',
    chance,
});
const birds = (kind: 'huhn' | 'gans', at: Spot, count: number): Item => ({
    kind,
    at,
    radius: kind === 'gans' ? 0.3 : 0.2,
    height: kind === 'gans' ? 0.6 : 0.35,
    turn: 'any',
    stray: 2.4,
    count,
});
/** The first grain of the year waits under a cover, from the harvest until it is threshed. */
const sheaves = (at: Spot, chance: number): Item => ({
    kind: 'garbenhaufen',
    at,
    radius: 1.5,
    height: 2.2,
    chance,
    season: { from: '25. Juli', until: '11. November' },
});

/**
 * What belongs to a farm of each rank, in metres around its middle. The gate is in the south. The numbers are assumptions,
 * carried over from the oblique view that Bastian approved on 2026-12-29.
 */
export const TEMPLATES: Record<Rank, { fence: Item[]; items: Item[] }> = {
    koetter: {
        fence: [
            fence([
                [0, -8.5],
                [-10, -8.5],
                [-10, 8.4],
                [10, 8.4],
                [10, -8.5],
                [4, -8.5],
            ]),
        ],
        items: [
            house('wohnstallhaus', [1, 3.4], [10.5, 5.8], [1.8, 5.6], 0, 0.6),
            yard([2, -2.4], [9, 5]),
            garden([-5.6, -4], [6, 5.4]),
            ...orchard([7.4, -4.8]),
            dung([7.8, 0.4], 0.9),
            wood([-6.6, 5.4], 90),
            birds('huhn', [2.5, -3.6], 4),
            beast('schaf', [4.6, -6.6], 1, 0.8, 0.5),
        ],
    },
    bauer: {
        fence: [
            fence([
                [0.6, -13.5],
                [-15, -13.5],
                [-15.4, 13],
                [15, 13.4],
                [15, -13.5],
                [5.4, -13.5],
            ]),
        ],
        items: [
            house('wohnstallhaus', [-3, 7], [17, 7.4], [2, 6.9], 2, 0.6),
            house('scheune', [9.8, -2.5], [9, 6.2], [1.9, 5.4], 92, 0.6),
            yard([1, -0.4], [13, 9]),
            garden([-9.4, -6.6], [7.4, 7.6]),
            ...orchard([11.5, 9.6], [11.8, -10.6]),
            dung([4.4, 0.6], 1.4),
            well([-2.4, -2.2], 0.5),
            oven([-1.8, -10.5], 0.6),
            sheaves([2.6, -9.6], 0.7),
            cart([1.6, -5], 70, 0.6),
            wood([-13.2, 6], 90),
            hives([-12, 11.8], 0.5),
            tree([-13, 1], 3.2, 9, 0.6),
            beast('schwein', [4, -11], 1.1, 0.7),
            beast('rind', [7.4, 11], 1.9, 1.3, 0.7),
            birds('huhn', [0, -5.5], 6),
        ],
    },
    'grosser-bauer': {
        fence: [
            fence([
                [0.6, -19.3],
                [-11, -19.7],
                [-23.5, -17.5],
                [-25, -1.8],
                [-23.9, 16.1],
                [-7.4, 17.3],
                [8.3, 18.8],
                [20.7, 18.4],
                [22.5, -5.5],
                [19.3, -18.4],
                [5.9, -19.1],
            ]),
        ],
        items: [
            house('wohnstallhaus', [-2.8, 8.7], [21.2, 7.5], [2.2, 7.2], 7),
            house('scheune', [12.6, 0.5], [11, 6.4], [2.1, 5.8], 100),
            house('speicher', [-14.6, 1.2], [4.4, 3.6], [2, 4.2]),
            shed([3.4, -8.4], [4, 2.4], 15),
            yard([-1, 1], [19, 11]),
            garden([-15.6, -7.6], [8.2, 9.2], 7),
            ...orchard([11, -8.7], [15.6, -8.2], [11.6, -13.1], [16.2, -12.5], [12.4, -16.5], [17, -16.2]),
            tree([-20.4, 9.6], 4.6, 12.5),
            well([-6.4, -3.1]),
            dung([5.8, 2.6], 1.7),
            sheaves([-4.4, -9], 1),
            oven([-8.6, -15.8]),
            hives([-20.6, -14.4]),
            cart([1.4, -3.6], 28),
            wood([-16.6, 13.4], 5),
            beast('rind', [17.6, 4], 1.9, 1.3),
            beast('rind', [17.4, 8], 1.8, 1.3),
            beast('pferd', [4, 14.8], 2.1, 1.5),
            beast('schwein', [6.4, -4.6], 1.2, 0.8),
            { ...beast('ferkel', [6.6, -6.6], 0.5, 0.35), count: 3, stray: 1 },
            birds('huhn', [-2, -5.5], 9),
            birds('gans', [-3, -14.6], 5),
        ],
    },
    // Manors are set by hand, each one has a story of its own.
    fronhof: { fence: [], items: [] },
};
