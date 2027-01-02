import { sumOf } from '../economy/book.ts';

import type { Book } from '../economy/book.ts';
import type { Work } from '@urbarium/tiles/embroidery';

type Scene = Work | 'kirche';

interface Post {
    name: string;
    /** The names it has in the accounts. */
    days: readonly string[];
    work: Scene;
    note: string;
    /** More than one kind of work, and nobody has parted them yet. */
    isMixed?: boolean;
}

/** Days of the accounts, put together so that they can be read at a glance. */
const POSTS: readonly Post[] = [
    { name: 'Haus und Garten', days: ['Haus und Garten'], work: 'backen', note: 'Was jeden Tag zu tun ist.' },
    { name: 'Kleidung', days: ['Kleidung'], work: 'spinnen', note: 'Vom Schaf bis zum Kittel.' },
    { name: 'Vieh', days: ['Vieh', 'Hüten', 'Pferde'], work: 'hueten', note: 'Füttern, melken, misten und hüten.' },
    { name: 'Acker', days: ['Acker'], work: 'pfluegen', note: 'Vom Pflügen bis zum Dreschen.' },
    {
        name: 'Holz und Heu',
        days: ['Holz und Heu', 'Holz'],
        work: 'holz',
        note: 'Niederwald, Brennholz und die Wiesen.',
        isMixed: true,
    },
    { name: 'Kirche', days: ['Messe und Seelsorge'], work: 'kirche', note: 'Pfarrer, Vikar und Glöckner.' },
    {
        name: 'Dienste und Fuhren',
        days: ['Dienste und Fuhren', 'lange Fuhren', 'Dienste', 'Dienste auf dem Hof', 'Dienst auf der Burg'],
        work: 'fahren',
        note: 'Arbeit und Fahrten für den Herrn.',
    },
    { name: 'Mühle', days: ['Mühle'], work: 'mahlen', note: 'Mahlen, auch für Nachbarorte.' },
    { name: 'Schmiede', days: ['Schmiede'], work: 'schmieden', note: 'Hufeisen, Sicheln und Pflugscharen.' },
    { name: 'Kalkofen', days: ['Kalkofen'], work: 'brennen', note: 'Brechen und brennen, wenn jemand baut.' },
];

/** The parts of the large posts. Those that are computed rest on a rate from a source (docs/arbeitszeit.md). */
const PARTS: Readonly<Record<string, { work: Scene; isComputed?: boolean }>> = {
    'Kochen und Backen': { work: 'backen', isComputed: true },
    'Mälzen und Brauen': { work: 'maelzen' },
    'Putzen und Waschen': { work: 'waschen', isComputed: true },
    'Wasser holen': { work: 'wasser', isComputed: true },
    Kinder: { work: 'kinder', isComputed: true },
    Garten: { work: 'garten' },
    Spinnen: { work: 'spinnen', isComputed: true },
    Weben: { work: 'weben', isComputed: true },
    Nähen: { work: 'naehen', isComputed: true },
    Pflügen: { work: 'pfluegen', isComputed: true },
    'Säen und Eggen': { work: 'saeen' },
    Jäten: { work: 'jaeten' },
    'Mist fahren': { work: 'misten' },
    Ernten: { work: 'ernten', isComputed: true },
    Einfahren: { work: 'fahren' },
    Dreschen: { work: 'dreschen', isComputed: true },
};

interface Part {
    name: string;
    work: Scene;
    amount: number;
    isComputed: boolean;
}
export interface Done extends Post {
    amount: number;
    parts: readonly Part[];
}

/** What all these houses do in a year, the largest first. */
export function workOf(houses: readonly Book[]): Done[] {
    return POSTS.map((post): Done => {
        const entries = houses.flatMap(({ work }) => work.days.filter(({ name }) => post.days.includes(name)));
        const pieces = entries.flatMap(({ parts = [] }) => parts);
        const parts = [...new Set(pieces.map(({ name }) => name))].map((name): Part => {
            const part = PARTS[name];
            if (part === undefined) throw new Error(`„${name}“ hat in der Statistik kein Bild`);
            const amount = sumOf(pieces.filter(piece => piece.name === name));
            return { name, amount, work: part.work, isComputed: part.isComputed === true };
        });
        return { ...post, parts, amount: sumOf(entries) };
    })
        .filter(({ amount }) => amount > 0)
        .toSorted((a, b) => b.amount - a.amount);
}
