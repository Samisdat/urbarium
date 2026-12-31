import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { areaOf, furrowAt, stripAt, stripCorners, stripsOf, turner } from './furlong.ts';
import { loadScene, settlementIds } from './load.ts';
import { footprint } from './shape.ts';
import { isLine } from './thing.ts';

import type { Position } from './basics.ts';

const DATA = resolve(import.meta.dirname, '../../../data');
const FIELDS = ['winterfeld', 'sommerfeld', 'brache'];

function isInside([x, y]: Position, ring: readonly Position[]): boolean {
    let isIn = false;
    for (const [index, [ax, ay]] of ring.entries()) {
        const [bx, by] = ring[(index + 1) % ring.length] ?? [ax, ay];
        if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) isIn = !isIn;
    }
    return isIn;
}

describe('a bundle of strips', () => {
    const corners: Position[] = [
        [0, 0],
        [200, 0],
        [200, 51],
        [0, 51],
    ];
    const bundle = { corners, angle: 0, strips: 3 };

    it('knows its area, the width of a strip and the length of a furrow', () => {
        expect(areaOf(corners)).toBe(10_200);
        expect(stripsOf(bundle)).toEqual({ from: 0, width: 17 });
        expect(furrowAt(bundle, 25)).toEqual([0, 200]);
        expect(furrowAt(bundle, 80)).toBeUndefined();
    });

    it('turns there and back again', () => {
        expect(turner(-33)(turner(33)([12, 7])).map(Math.round)).toEqual([12, 7]);
    });
});

/** The rules that Bastian approved on 2026-12-31 (step 18). */
describe.each(settlementIds(DATA))('the fields around %s', id => {
    const { furlongs, parts } = loadScene(DATA, id);
    const common = furlongs.filter(({ owners }) => owners !== undefined);
    const ownersIn = (field: string) =>
        new Set(common.filter(furlong => furlong.field === field).flatMap(({ owners = [] }) => owners));

    it('consist of strips that a team can plough in about a day', () => {
        for (const furlong of furlongs) {
            const { width } = stripsOf(furlong);
            const mean = areaOf(furlong.corners) / (width * furlong.strips);
            expect(width, furlong.id).toBeGreaterThan(11);
            expect(width, furlong.id).toBeLessThan(24);
            expect(mean, furlong.id).toBeGreaterThan(85);
            expect(mean, furlong.id).toBeLessThan(305);
        }
    });

    it('have few and straight edges', () => {
        for (const { id: name, corners } of furlongs) expect(corners.length, name).toBeLessThanOrEqual(12);
    });

    it('leave ways, water and houses alone, and herds stay out of the standing corn', () => {
        const standing = parts.filter(({ kind }) => kind !== 'herde');
        const things = (list: typeof parts) => list.flatMap(part => part.things.filter(({ kind }) => kind !== 'zaun'));
        for (const { id: name, field, corners } of furlongs) {
            const inWay = things(field === 'sommerfeld' ? parts : standing).filter(thing =>
                footprint(thing)
                    .flat()
                    .some(corner => isInside(corner, corners))
            );
            expect(
                inWay.map(thing => thing.id),
                name
            ).toEqual([]);
        }
    });

    it('say for every strip how it looks, and sheep stand where weeds grow', () => {
        for (const { id: name, strips, states } of furlongs) expect(states.length, name).toBe(strips);
        const sheep = parts.flatMap(part =>
            part.things.filter(({ kind }) => part.kind === 'herde' && kind === 'schaf')
        );
        const grounds = sheep.map(thing => {
            const strip = isLine(thing) ? undefined : stripAt(furlongs, thing.at);
            return strip?.furlong.states[strip.index];
        });
        expect(new Set(grounds)).toEqual(new Set(['unkraut']));
    });

    it('are cut into strips that fill them, and every strip is found again', () => {
        for (const furlong of common) {
            const strips = Array.from({ length: furlong.strips }, (_, index) => stripCorners(furlong, index));
            const whole = strips.reduce((sum, corners) => sum + areaOf(corners), 0);
            expect(whole, furlong.id).toBeCloseTo(areaOf(furlong.corners), 0);
        }
    });

    it('are three of about the same size', () => {
        const sizes = FIELDS.map(field =>
            common.filter(furlong => furlong.field === field).reduce((sum, { corners }) => sum + areaOf(corners), 0)
        );
        expect(Math.max(...sizes) / Math.min(...sizes)).toBeLessThan(1.25);
    });

    it('give everybody strips in all three', () => {
        const everybody = new Set(FIELDS.flatMap(field => [...ownersIn(field)]));
        for (const field of FIELDS) expect(ownersIn(field)).toEqual(everybody);
        for (const { owners = [], strips } of common) expect(owners).toHaveLength(strips);
    });

    it('do not lie on top of each other', () => {
        for (const one of furlongs) {
            const { from, width } = stripsOf(one);
            const back = turner(-one.angle);
            // The middle of every furrow that lies in the bundle itself, which may have an inward corner
            const spots = Array.from({ length: one.strips }, (_, index) => {
                const v = from + (index + 0.5) * width;
                const [start, end] = furrowAt(one, v) ?? [0, 0];
                return back([(start + end) / 2, v]);
            }).filter(spot => isInside(spot, one.corners));
            const isUnder = (corners: Position[]) => spots.some(spot => isInside(spot, corners));
            const under = furlongs.filter(other => other !== one && isUnder(other.corners));
            expect(
                under.map(other => other.id),
                one.id
            ).toEqual([]);
        }
    });
});
