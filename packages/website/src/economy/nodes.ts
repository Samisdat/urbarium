import { lordsOf } from './dues.ts';

import type { Book, Link, Node, Stream, Till } from './book.ts';
import type { World } from './streams.ts';
import type { Village } from '@urbarium/data';

const inTill = (books: readonly Book[], till: Till) => books.filter(book => book.till === till);
const people = (books: readonly Book[]) => `${books.reduce((sum, book) => sum + book.people, 0)} Menschen`;
const nameOfRole = (village: Village | undefined, wanted: string) =>
    village?.powers.find(({ role }) => role === wanted)?.name;

/** Neighbours by name, and everybody else in one word. */
function elsewhere(links: readonly Link[], streams: readonly Stream[]): Node {
    const names = [...new Set(links.map(({ village }) => village))];
    const isOpen = streams.some(stream => stream.isOpen && [stream.from, stream.to].includes('aussen'));
    if (names.length === 0) return { id: 'aussen', name: 'Andere Orte', note: 'offen', isOpen: true };
    return {
        id: 'aussen',
        name: names.length > 3 ? `${names.length} Nachbarorte` : names.join(', '),
        note: isOpen ? 'und andere' : 'Nachbarn',
        isOpen: false,
    };
}

/** Somebody outside is only shown if something flows, so an empty name never gets on the page. */
function outsiders({ scene, records, village, estate, landlords }: World): Node[] {
    const tithe = estate?.lord ?? nameOfRole(village, 'Zehntherr');
    const landlord = nameOfRole(village, 'Grundherr des größten Hofs');
    // One box for both, as long as both are the same.
    if (landlord !== undefined && landlord !== tithe) {
        throw new Error(`${scene.name}: Grundherr und Zehntherr brauchen eigene Kästen in der Ansicht Wirtschaft`);
    }
    const places = new Set(scene.parts.map(({ place }) => place));
    const farms = records.deliveries.flatMap(({ from, to }) =>
        'settlement' in from && from.lord === undefined && places.has(to) ? [from.settlement] : []
    );
    const counts = records.purses
        .filter(({ family }) => scene.homes.some(({ estate }) => estate?.family === family))
        .map(({ income: { from } }) => records.lords[from]?.name ?? from);
    return [
        { id: 'zehntherr', name: tithe ?? 'Zehntherr', note: tithe ? '' : 'offen', isOpen: !tithe },
        { id: 'hoefe', name: estate?.farms ?? farms.join(', '), note: 'Höfe', isOpen: false },
        { id: 'graf', name: counts.join(', '), note: '', isOpen: false },
        ...lordsOf(landlords),
    ];
}

/** Who stands at the ends of the streams. */
export function nodesOf(world: World, streams: readonly Stream[]): Node[] {
    const { village, books, title, links } = world;
    const family = village?.powers.find(({ opens }) => opens?.kind === 'family')?.name;
    const house = (id: 'hof' | 'ritter', name?: string) =>
        inTill(books, id).map((book): Node => ({
            id,
            name: name ?? book.name,
            note: people([book]),
            book: book.id,
            isOpen: false,
        }));
    return [
        ...outsiders(world),
        elsewhere(links, streams),
        ...house('hof'),
        ...house('ritter', family),
        { id: 'dorf' as const, name: title, note: people(inTill(books, 'dorf')), isOpen: false },
    ].filter(({ id }) => streams.some(({ from, to }) => from === id || to === id));
}
