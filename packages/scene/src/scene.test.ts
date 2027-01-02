import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { drawFarm } from './farm.ts';
import { groundAt } from './ground.ts';
import { headsOf } from './herd.ts';
import { loadScene, loadSettlement, settlementIds } from './load.ts';
import { collisions, roomAmong } from './rules.ts';
import { distanceToLine, footprint, overlaps, placer } from './shape.ts';
import { toText } from './text.ts';
import { GROUNDS, isBox, isLine, isRound, TRIFLES } from './thing.ts';

import type { Position, Thing, ThingKind } from './thing.ts';

const DATA = resolve(import.meta.dirname, '../../../data');
const OPTIONAL = new Set<ThingKind>([...TRIFLES]);

const box = (kind: ThingKind, at: Position, size: Position = [10, 6]): Thing => ({
    id: 'haus',
    kind,
    origin: 'ergaenzt',
    at,
    angle: 30,
    size,
});
const line = (kind: ThingKind, points: Position[], width = 2): Thing => ({
    id: 'linie',
    kind,
    origin: 'ergaenzt',
    line: points,
    width,
});

describe('shapes', () => {
    it('share ground only if they really cover each other', () => {
        const [a = []] = footprint(box('scheune', [0, 0]));
        const [b = []] = footprint(box('scheune', [4, 4]));
        const [c = []] = footprint(box('scheune', [20, 0]));
        expect(overlaps(a, b)).toBe(true);
        expect(overlaps(a, c)).toBe(false);
    });

    it('turn against the clock and mirror to the other side', () => {
        const [x, y] = placer([100, 200], 90)(5, 0);
        expect([x, y].map(Math.round)).toEqual([100, 205]);
        expect(placer([0, 0], 0, true)(5, 1)).toEqual([-5, 1]);
    });
});

describe('one piece of ground holds one thing (step 19)', () => {
    const brook = line('bach', [
        [0, -20],
        [0, 20],
    ]);
    const way = line('weg', [
        [-20, 0],
        [20, 0],
    ]);

    it('refuses a house in a brook, also for kinds without a rule of their own', () => {
        expect(collisions([brook, box('scheune', [0, 0])])).toHaveLength(1);
        expect(collisions([way, box('garten', [0, 0])])).toHaveLength(1);
        expect(roomAmong([brook]).fits(box('schuppen', [0, 5]))).toBe(false);
        expect(roomAmong([brook]).fits(box('schuppen', [30, 5]))).toBe(true);
    });

    it('lets a way through the water only at a ford', () => {
        expect(collisions([brook, way])).toHaveLength(1);
        expect(collisions([brook, way, box('furt', [0, 0], [8, 8])])).toEqual([]);
    });

    it('lets open ground lie under everything', () => {
        expect(collisions([box('hofplatz', [0, 0]), box('scheune', [0, 0])])).toEqual([]);
    });
});

describe.each(settlementIds(DATA))('the scene of %s', id => {
    const settlement = loadSettlement(DATA, id);
    const { parts, bounds, grounds } = loadScene(DATA, id);
    const all = parts.flatMap(part => part.things.map(thing => ({ ...thing, id: `${part.id}/${thing.id}` })));
    const farms = parts.filter(({ kind }) => kind === 'hof');

    it('has nothing that lies on something else', () => {
        expect(collisions(all).map(([a, b]) => `${a.id} auf ${b.id}`)).toEqual([]);
    });

    it('gives every farm a landscape, a rank and a yard that a way leads to', () => {
        const ways = all.filter(isLine).filter(({ kind }) => kind === 'weg');
        for (const { id: farm, rank, landscape, things } of farms) {
            expect([rank, landscape], farm).not.toContain(undefined);
            const access = things.filter(isLine).find(({ kind }) => kind === 'zugang');
            const [start] = access?.line ?? [];
            const nearest = Math.min(
                ...ways.map(way => (start === undefined ? Infinity : distanceToLine(start, way.line) - way.width / 2))
            );
            expect(nearest, `${farm}: Weg`).toBeLessThan(2.5);
        }
    });

    it('puts knights without land on a farm that feeds them', () => {
        for (const { kind, host } of parts) {
            expect(kind === 'rittersitz', host).toBe(host !== undefined);
            if (host !== undefined) expect(farms.find(farm => farm.id === host)?.rank).toBe('fronhof');
        }
    });

    it('keeps stone houses for manors and the church', () => {
        for (const { kind, rank, things } of parts) {
            const hasStone = things.some(thing => isBox(thing) && thing.wall === 'stein');
            if (hasStone) expect(['kirche', 'rittersitz'].includes(kind) || rank === 'fronhof').toBe(true);
        }
    });

    it('says where every thing comes from, and calls nothing attested without a source', () => {
        for (const thing of all) {
            if (thing.origin !== 'ergaenzt') expect(thing.reason, thing.id).toBeDefined();
            if (thing.origin === 'belegt') expect(thing.sources?.length, thing.id).toBeGreaterThan(0);
            if (OPTIONAL.has(thing.kind)) expect(thing.origin, thing.id).toBe('ergaenzt');
        }
    });

    it('keeps fire away from thatch and mills at the water (step 19)', () => {
        const waters = all.filter(isLine).filter(({ kind }) => kind === 'muehlgraben');
        const thatched = all.filter(isBox).filter(({ roof, kind }) => roof === 'stroh' && kind !== 'schuppen');
        for (const thing of all) {
            if (isLine(thing)) continue;
            if (thing.kind === 'muehlrad') {
                expect(Math.min(...waters.map(({ line: course }) => distanceToLine(thing.at, course)))).toBeLessThan(1);
            }
            if (!['schmiede', 'kalkofen', 'meiler'].includes(thing.kind)) continue;
            const nearest = Math.min(...thatched.map(({ at }) => Math.hypot(at[0] - thing.at[0], at[1] - thing.at[1])));
            expect(nearest, thing.id).toBeGreaterThan(25);
        }
    });

    it('dams a brook only where a ditch branches off just above (step 19)', () => {
        const courses = all.filter(isLine);
        for (const weir of all.filter(({ kind }) => kind === 'wehr').filter(isBox)) {
            const brooks = courses.filter(({ kind }) => kind === 'fluss' || kind === 'bach');
            expect(Math.min(...brooks.map(({ line: course }) => distanceToLine(weir.at, course)))).toBeLessThan(1);
            const starts = courses.filter(({ kind }) => kind === 'muehlgraben').map(({ line: course }) => course[0]);
            const nearest = starts.map(start =>
                start ? Math.hypot(start[0] - weir.at[0], start[1] - weir.at[1]) : 99
            );
            expect(Math.min(...nearest), weir.id).toBeLessThan(6);
        }
    });

    it('leaves room beside the way to the church, and more at its door (step 19)', () => {
        const paths = all.filter(isLine).filter(({ kind, name }) => kind === 'weg' && name === 'Weg zur Kirche');
        expect(paths.length).toBeGreaterThan(0);
        for (const grave of all.filter(isBox).filter(({ kind }) => kind === 'grab')) {
            for (const { line: course, width } of paths) {
                const door = course.slice(-1);
                const corners = footprint(grave).flat();
                const beside = Math.min(...corners.map(corner => distanceToLine(corner, course))) - width / 2;
                expect(beside, grave.id).toBeGreaterThanOrEqual(3);
                expect(Math.min(...corners.map(corner => distanceToLine(corner, door))), grave.id).toBeGreaterThan(4.9);
            }
        }
    });

    it('shares a team of horses in both directions', () => {
        for (const { id: farm, team = [] } of parts) {
            for (const other of team) {
                const found = parts.find(part => part.id === other);
                expect(found?.team?.toSorted(), `${farm} und ${other}`).toEqual(
                    [farm, ...team].filter(name => name !== other).toSorted()
                );
            }
        }
    });

    it('has as many animals in the herds as the farms own (step 18)', () => {
        const alone = settlement.farms.filter(farm => farm.alone).map(farm => farm.id);
        for (const { id: name, kind: beast } of settlement.herds) {
            const herd = parts.find(part => part.id === name)?.things.filter(({ kind }) => kind === beast);
            expect(herd?.length, name).toBe(headsOf(parts, beast, alone));
        }
    });

    it('lets the charcoal burner work in the plot cut last winter (ADR 0047)', () => {
        const spots = all.filter(({ kind }) => kind === 'meiler').flatMap(thing => ('at' in thing ? [thing.at] : []));
        expect(spots.map(spot => groundAt(grounds, spot)?.age)).toEqual(spots.map(() => 0));
    });

    it('marks every workshop as projected', () => {
        for (const { kind, projection, id: part } of parts) {
            if (kind === 'gewerbe') expect(projection, part).toBeDefined();
        }
    });

    it('stands inside its bounds and names every thing once', () => {
        expect(new Set(all.map(thing => thing.id)).size).toBe(all.length);
        for (const thing of all) {
            // Ways, brooks and what crosses them go on beyond the edge.
            if (isLine(thing) || thing.kind === 'furt') continue;
            const [east, north] = thing.at;
            expect(east > bounds.west && east < bounds.east && north > bounds.south && north < bounds.north).toBe(true);
        }
    });

    it('is written like the script writes it', () => {
        for (const file of readdirSync(`${DATA}/scenes/${id}`)) {
            const text = readFileSync(`${DATA}/scenes/${id}/${file}`, 'utf8');
            expect(text, file).toBe(toText(JSON.parse(text)));
        }
    });

    it('draws a farm from its own name only, so a new neighbour changes nobody', () => {
        const [site] = settlement.farms;
        if (site === undefined) throw new Error('no farm');
        const far = box('scheune', [bounds.west + 5, bounds.south + 5]);
        const alone = drawFarm(site, settlement.landscape, []);
        expect(drawFarm(site, settlement.landscape, [far])).toEqual(alone);
        const other = drawFarm({ ...site, id: 'anderer-hof' }, settlement.landscape, []);
        expect(other.part.things).not.toEqual(alone.part.things);
    });

    it('reports what finds no room instead of squeezing it in', () => {
        const [site] = settlement.farms;
        if (site === undefined) throw new Error('no farm');
        const { part, left } = drawFarm(site, settlement.landscape, [box('scheune', site.at, [60, 60])]);
        expect(left).toContain('wohnstallhaus');
        expect(
            part.things.every(
                thing => isLine(thing) || (GROUNDS as readonly string[]).includes(thing.kind) || isRound(thing)
            )
        ).toBe(true);
    });
});
