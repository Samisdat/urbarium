import { describe, expect, it, vi } from 'vitest';

import { fetchLand, readMonuments } from './land.ts';
import { fetchLists } from './wikipedia.ts';

const netOf = (answer: (url: URL) => string) => {
    const fetch = vi.fn<(url: string) => Promise<Response>>(async url => new Response(answer(new URL(url))));
    return { fetch, wait: async () => {} };
};
const page = (title: string, content?: string) => ({
    title,
    ...(content === undefined ? {} : { revisions: [{ slots: { main: { content } } }] }),
});

describe('fetchLists', () => {
    it('follows the parts of an answer until every list has its text', async () => {
        const net = netOf(({ searchParams }) => {
            const name = searchParams.get('gcmtitle') ?? 'Köln';
            return JSON.stringify(
                searchParams.has('rvcontinue')
                    ? { query: { pages: [page(`${name} B`, 'b')] } }
                    : { continue: { rvcontinue: '1' }, query: { pages: [page(`${name} A`, 'a'), page(`${name} B`)] } }
            );
        });
        const lists = await fetchLists(net, () => {});
        expect(net.fetch).toHaveBeenCalledTimes(6);
        expect([...lists.values()]).toEqual(['a', 'b', 'a', 'b', 'a', 'b']);
    });

    it('does not take an error or an empty answer for a result', async () => {
        await expect(
            fetchLists(
                netOf(() => '{"error":{"code":"x"}}'),
                () => {}
            )
        ).rejects.toThrow('Wikipedia meldet');
        await expect(
            fetchLists(
                netOf(() => '{}'),
                () => {}
            )
        ).rejects.toThrow('Keine Listen gefunden');
    });
});

/** Shortened from a real answer of 2026-12-25. */
const member = (id: string, name: string, position: string) =>
    `<wfs:member><ps:ProtectedSites_Archaeological_Point gml:id="ProtectedSites_Archaeological_Point.${id}">` +
    `<ps:SHAPE><gml:Point gml:id="p.${id}" srsName="urn:ogc:def:crs:EPSG::25832">${position}</gml:Point></ps:SHAPE>` +
    `<ps:nummer>${id}</ps:nummer>${name === '' ? '' : `<ps:sitename>${name}</ps:sitename>`}` +
    '<ps:designation>Bodendenkmal</ps:designation></ps:ProtectedSites_Archaeological_Point></wfs:member>';
const collection = (matched: number, returned: number, members = '') =>
    `<wfs:FeatureCollection numberMatched="${matched}" numberReturned="${returned}">${members}</wfs:FeatureCollection>`;

describe('land', () => {
    it('reads points and the middle of outlines', () => {
        const xml =
            member('a', 'Haus &amp; Hof', '<gml:pos>382199.53700000 5697740.15020000</gml:pos>') +
            member('ohne-namen', '', '<gml:pos>1 2</gml:pos>') +
            member('b', 'Wall', '<gml:posList>0 0 10 0 10 20 0 20 0 0</gml:posList>');
        expect(readMonuments(xml)).toEqual([
            { id: 'a', name: 'Haus & Hof', east: 382_200, north: 5_697_740 },
            { id: 'b', name: 'Wall', east: 5, north: 10 },
        ]);
    });

    it('asks for smaller blocks when an answer is cut off', async () => {
        const net = netOf(({ searchParams }) => {
            const [west, , east] = (searchParams.get('BBOX') ?? '').split(',').map(Number);
            return (east ?? 0) - (west ?? 0) === 10_000
                ? collection(8, 2)
                : collection(1, 1, member('a', 'Wall', '<gml:pos>1 2</gml:pos>'));
        });
        await expect(fetchLand(net, () => {})).resolves.toHaveLength(1);
        expect(net.fetch).toHaveBeenCalledTimes(4 * 36 * 5);
    });

    it('stops if the answer cannot be read', async () => {
        await expect(
            fetchLand(
                netOf(() => '<ExceptionReport/>'),
                () => {}
            )
        ).rejects.toThrow('ExceptionReport');
        await expect(
            fetchLand(
                netOf(() => collection(1, 1, '<wfs:member/>')),
                () => {}
            )
        ).rejects.toThrow('anders aus');
    });
});
