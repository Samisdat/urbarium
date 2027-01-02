import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';
import { loadScene, settlementIds } from '@urbarium/scene/load';
import { expect, it } from 'vitest';

import { sumOf } from '../economy/book.ts';
import { regionOf } from '../economy/region.ts';
import { censusOf } from './census.ts';
import { goodsOf, quantity } from './goods.ts';
import { lineUp, ORDERS, tallyOf } from './tally.ts';
import { isDueIn, monthsOf, TASKS } from './year.ts';

const DATA = resolve(import.meta.dirname, '../../../../data');
const records = loadDataset(DATA);
const { places, villages, settlements } = records;
const scenes = settlementIds(DATA).map(id => loadScene(DATA, id));
const { drawn, outlines } = regionOf({ scenes, villages, settlements, places, records });
const counted = scenes.map(scene => {
    const ledger = drawn.find(({ id }) => id === scene.id)?.ledger;
    if (ledger === undefined) throw new Error(`${scene.name} has no economy`);
    return { id: scene.id, ledger, census: censusOf(scene, ledger.books) };
});
const all = [...counted, ...outlines];

it('counts as many people as live in the books, house by house', () => {
    for (const { ledger, census } of counted) {
        for (const { id, people } of ledger.books) {
            expect(census.souls.filter(({ house }) => house === id).length, id).toBe(people);
        }
    }
});

it('names the work of everybody by what they do', () => {
    const works = new Set(counted.flatMap(({ census }) => census.souls.map(({ work }) => work)));
    expect([...works].toSorted((a, b) => a.localeCompare(b, 'de'))).toMatchInlineSnapshot(`
      [
        "auf dem Altenteil",
        "Bauer",
        "Bäuerin",
        "Frau des Ritters",
        "Glöckner",
        "Haushälterin",
        "Hirte",
        "Kalkbrenner",
        "Kind, hilft mit",
        "Kleinkind",
        "Knecht",
        "Kötter",
        "Kötterin",
        "Magd",
        "Meier",
        "Meierin",
        "Müller",
        "Pfarrer",
        "Ritter",
        "Schmied",
        "Vikar",
      ]
    `);
});

it('puts every day of work into exactly one post', () => {
    for (const village of all) {
        const days = sumOf(village.ledger.books.flatMap(({ work }) => work.days));
        const posts = tallyOf([village]).work.reduce((sum, { amount }) => sum + amount, 0);
        expect(posts, village.ledger.village).toBeCloseTo(days, 5);
    }
});

it('lines up everybody in every order, also those nobody has rolled yet', () => {
    const tally = tallyOf(all);
    expect(tally.isPartly).toBe(true);
    for (const { id } of ORDERS) {
        const groups = lineUp(tally, id);
        expect(groups.reduce((sum, { souls, unknown }) => sum + souls.length + unknown, 0)).toBe(tally.people);
    }
});

it('shows a gap instead of a zero where nobody has drawn a hen', () => {
    const outline = tallyOf(outlines.slice(0, 1));
    const hens = goodsOf(outline).find(({ name }) => name === 'Hühner');
    expect(hens?.stamp).toBe('fehlt');
    expect(hens && quantity(hens)).toBe('fehlt');
});

it('knows spans that run over the turn of the year', () => {
    const threshing = TASKS.find(({ name }) => name === 'Dreschen');
    if (threshing === undefined) throw new Error('nobody threshes');
    expect([1, 3, 4, 9, 10].map(month => isDueIn(threshing, month))).toEqual([true, true, false, false, true]);
    expect(monthsOf(threshing)).toBe('Oktober bis März');
});
