import { describe, expect, it } from 'vitest';

import { readPeriod } from './period.ts';
import { existenceStatement, groundStatement, lordStatement, useSourceKinds } from './statement.ts';

import type { Mention } from './mention.ts';

const PERIOD = readPeriod(new URL('../../../data', import.meta.url).pathname);
const at = (year: number, extra: Partial<Mention> = {}): Mention => ({
    title: String(year),
    year,
    from: year,
    to: year,
    resolution: undefined,
    approximate: false,
    source: 'test',
    page: '1',
    link: undefined,
    lord: undefined,
    holder: undefined,
    stillStanding: false,
    statement: 'Test',
    quote: undefined,
    verified: true,
    ...extra,
});
const existence = (...mentions: Mention[]) => existenceStatement(mentions, [], PERIOD).probability;

describe('existence (ADR 0019)', () => {
    it.each([
        ['an old building that still stands', [at(1000, { stillStanding: true })], 100],
        ['a source of the time', [at(1300)], 90],
        ['two sources of the time', [at(1290), at(1300)], 95],
        ['sources before and after', [at(1220), at(1400)], 95],
        ['one older source', [at(1081)], 70],
        ['one source from 1249', [at(1249)], 70],
        ['one later source', [at(1351)], 60],
        ['the map of 1846 alone', [at(1846)], 25],
        ['a younger building that still stands', [at(1550, { stillStanding: true })], 25],
    ])('for %s', (_, mentions, probability) => {
        expect(existence(...mentions)).toBe(probability);
    });

    it.each([
        ['a century that begins too early', [at(1250, { from: 1201, to: 1300 })], 70],
        ['a century that ends too late', [at(1350, { from: 1301, to: 1400 })], 60],
        ['a span inside the time of the map', [at(1270, { from: 1258, to: 1288 })], 90],
        ['an old building with a wide date', [at(1200, { from: 1101, to: 1300, stillStanding: true })], 100],
    ])('takes %s for what it can mean at worst', (_, mentions, probability) => {
        expect(existence(...mentions)).toBe(probability);
    });

    it('never gets certain by many sources from one side alone', () => {
        expect(existence(at(900), at(1000), at(1100), at(1200))).toBe(80);
    });

    it('counts neighbouring years as one event', () => {
        expect(existence(at(1354), at(1355))).toBe(existence(at(1354)));
        expect(existence(at(1354), at(1360))).toBe(65);
    });

    it('halves what nobody has checked and says what it could become', () => {
        const statement = existenceStatement([at(1000, { stillStanding: true, verified: false })], [], PERIOD);
        expect(statement).toMatchObject({ probability: 50, whenChecked: 100 });
    });

    it('takes the checked part in full, if that is more', () => {
        const older = at(1081);
        const open = at(1300, { verified: false });
        expect(existenceStatement([older, open], [], PERIOD)).toMatchObject({ probability: 70, whenChecked: 95 });
    });

    it('gives a mere hint half its value, and nothing beside a direct source', () => {
        expect(existenceStatement([at(1298)], ['1298'], PERIOD).probability).toBe(45);
        expect(existenceStatement([at(1182), at(1298)], ['1298'], PERIOD).probability).toBe(70);
    });

    it('lists every source', () => {
        const { references } = existenceStatement([at(1182, { link: 'https://example.org' }), at(1290)], [], PERIOD);
        expect(references).toEqual([
            { source: 'test', mention: '1182', link: 'https://example.org' },
            { source: 'test', mention: '1290', link: undefined },
        ]);
    });
});

describe('lord', () => {
    const owned = (year: number, lord: string) => at(year, { lord });

    it('is less certain the older the source', () => {
        expect(lordStatement([owned(1182, 'a')], 'a', [], PERIOD).probability).toBe(60);
        expect(lordStatement([owned(1312, 'a')], 'a', [], PERIOD).probability).toBe(90);
    });

    it('is less certain when the source may mean a later time', () => {
        const late = at(1350, { lord: 'a', from: 1301, to: 1400 });
        expect(lordStatement([late], 'a', [], PERIOD)).toMatchObject({ probability: 60 });
    });

    it('stays open when sources name different lords', () => {
        const { probability, reason } = lordStatement([owned(1290, 'a'), owned(1310, 'b')], 'a', [], PERIOD);
        expect(probability).toBe(50);
        expect(reason).toContain('Andere Quellen');
    });
});

describe('position, people and course', () => {
    it('follow from the ground', () => {
        expect(groundStatement('bau', ['test'], true).probability).toBe(100);
        expect(groundStatement('bau', ['test'], false)).toMatchObject({ probability: 50, whenChecked: 100 });
        expect(groundStatement('umgebung', ['test'], true).probability).toBe(50);
        expect(groundStatement('angenommen', [], true)).toMatchObject({ probability: 20, references: [] });
    });
});

describe('kinds of sources (ADR 0031)', () => {
    it('weigh by the strongest source and round down to steps of five', () => {
        useSourceKinds({ thesis: 'forschung', inventory: 'inventar', society: 'heimatkunde', wiki: 'nachschlagewerk' });
        const within = (...sources: string[]) =>
            existence(...sources.map((source, index) => at(1290 + 2 * index, { source })));
        expect([within('thesis'), within('inventory'), within('society'), within('wiki')]).toEqual([90, 80, 60, 50]);
        expect(within('wiki', 'thesis')).toBe(95);
        expect(groundStatement('nachfolger', ['inventory'], true).probability).toBe(70);
        expect(groundStatement('angenommen', [], true).probability).toBe(20);
        useSourceKinds({});
    });
});
