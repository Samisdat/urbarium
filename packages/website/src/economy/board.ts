import { PENCE } from '@urbarium/data/economy';

import { count, signed, tonnes } from './amounts.ts';
import { grainOfKind, sumOf } from './book.ts';

import type { Book, Good, Harvest } from './book.ts';

/** What is drawn on a tile. */
type Picture = 'feld' | 'brache' | 'haus' | 'stall' | 'garten' | 'wald' | 'wiese' | 'truhe';

export interface Tile {
    name: string;
    picture: Picture;
    column: number;
    row: number;
    good: Good;
    /** A word or a number on the tile. */
    label: string;
    text: string;
}

function chestOf({ rent, money, grain, rank }: Book, harvest: Harvest): Pick<Tile, 'name' | 'good' | 'label' | 'text'> {
    if (rent > 0) {
        return {
            name: 'Zinstruhe',
            good: 'geld',
            label: `−${count(rent)} Pf`,
            text: `${count(rent)} Pfennige im Jahr gehen an den Grundherrn, dazu ein Tier. Wer das war, ist offen.`,
        };
    }
    const given = grain[harvest].out.find(({ kind, name }) => kind === 'abgabe' && name.startsWith('Pacht'));
    if (given !== undefined) {
        return {
            name: 'Pachtkorn',
            good: 'korn',
            label: `−${tonnes(given.amount)}`,
            text: `${given.name}: ${tonnes(given.amount)} Korn im Jahr.`,
        };
    }
    return {
        name: 'Geldtruhe',
        good: 'geld',
        label: `+${count(sumOf(money.in))} Pf`,
        text: `${rank}: Zins zahlt das Haus nicht. Geld bringen ${money.in.map(({ name }) => name).join(' und ')}.`,
    };
}

/** Three fields in front, house, stable and garden behind them, then wood and meadow that all share. */
export function tilesOf(book: Book, harvest: Harvest): Tile[] {
    const half = grainOfKind(book.grain[harvest], 'ernte') / 2;
    const { rind, schwein, schaf, pferd } = book.animals;
    const heads = rind + schwein + schaf + pferd;
    return [
        {
            ...{ name: 'Roggenfeld', picture: 'feld', column: 0, row: 0, good: 'korn' },
            label: `+${tonnes(half)}`,
            text: 'Im Herbst gesät, im Juli geschnitten. Die zehnte Garbe geht an den Zehntherrn.',
        },
        {
            ...{ name: 'Haferfeld', picture: 'feld', column: 1, row: 0, good: 'korn' },
            label: `+${tonnes(half)}`,
            text: 'Im Frühjahr gesät. Hafer ist für Pferde, Brei und Bier.',
        },
        {
            ...{ name: 'Brache', picture: 'brache', column: 2, row: 0, good: 'vieh' },
            label: 'Weide',
            text: 'Ruht ein Jahr. Das Vieh weidet darauf und düngt sie.',
        },
        {
            ...{ name: 'Haus', picture: 'haus', column: 0, row: 1, good: 'arbeit' },
            label: `${book.people} Leute`,
            text: `${book.people} Menschen. Sie essen ${tonnes(grainOfKind(book.grain[harvest], 'essen'))} Korn im Jahr.`,
        },
        {
            ...{ name: 'Stall', picture: 'stall', column: 1, row: 1, good: 'vieh' },
            label: book.isCottage ? '1 bis 2' : `${count(heads)} Tiere`,
            text: book.isCottage
                ? 'Ein Schwein, manchmal eine Kuh. Ein Pferd kann sich hier niemand leisten.'
                : `Pferde: ${count(pferd)}, Rinder: ${count(rind)}, Schweine: ${count(schwein)}, Schafe: ${count(schaf)}.`,
        },
        {
            ...{ name: 'Garten', picture: 'garten', column: 2, row: 1, good: 'arbeit' },
            label: 'Kohl',
            text: 'Kohl, Bohnen und Zwiebeln. In der Bilanz fehlt er noch.',
        },
        {
            ...{ name: 'Wald', picture: 'wald', column: 0, row: 2, good: 'arbeit' },
            label: 'Holz',
            text: 'Den Niederwald nutzen alle gemeinsam.',
        },
        {
            ...{ name: 'Wiese', picture: 'wiese', column: 1, row: 2, good: 'vieh' },
            label: 'Heu',
            text: 'Das Heu entscheidet, wie viele Tiere durch den Winter kommen.',
        },
        { picture: 'truhe', column: 2, row: 2, ...chestOf(book, harvest) },
    ];
}

/** The four stores over the board. */
export function storesOf(book: Book, rest: number, free: number): { good: Good; text: string }[] {
    const { rind, schwein, schaf, pferd } = book.animals;
    return [
        { good: 'korn', text: `${signed(rest)} t` },
        { good: 'vieh', text: book.isCottage ? '1 bis 2' : `${count(rind + schwein + schaf + pferd)} Tiere` },
        {
            good: 'geld',
            text: `${count(sumOf(book.money.in) / (book.till === 'ritter' ? PENCE : 1))} ${book.till === 'ritter' ? 'Mark' : 'Pf'}`,
        },
        { good: 'arbeit', text: `${count(free)} Tage frei` },
    ];
}
