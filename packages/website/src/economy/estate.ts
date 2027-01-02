import { sumOf } from './book.ts';

import type { Book, Entry } from './book.ts';
import type { Estate } from '@urbarium/data';

/** Work that somebody owes. */
const isService = ({ cause }: Entry) => cause === 'pflicht';
/** Pence and days that a village owes, whoever gets them. */
export const rentOf = (books: readonly Book[]) => books.reduce((sum, { rent }) => sum + rent, 0);
export const serviceOf = (books: readonly Book[]) => sumOf(books.flatMap(({ work }) => work.days.filter(isService)));

/** Rent and days of the village and the farms around go to the manor, and the rent goes on to its lord (ADR 0051). */
export function throughManor(houses: readonly Book[], { rent, service }: Estate): Book[] {
    const books = houses.map((book): Book =>
        book.house === 'bauer'
            ? {
                  ...book,
                  work: {
                      ...book.work,
                      days: [
                          ...book.work.days.filter(entry => !isService(entry)),
                          { name: 'Dienste auf dem Hof', amount: service.days, cause: 'pflicht' },
                      ],
                  },
              }
            : book
    );
    const village = books.filter(({ till }) => till === 'dorf');
    const pence = rentOf(village);
    return books.map((book): Book =>
        book.till === 'hof'
            ? {
                  ...book,
                  money: {
                      in: [
                          ...book.money.in,
                          { name: 'Zins des Dorfs', amount: pence, cause: 'pflicht' },
                          { name: 'Zins aus dem Umland', amount: rent.pence, cause: 'pflicht' },
                      ],
                      out: [
                          ...book.money.out,
                          { name: 'dieser Zins an das Stift', amount: pence + rent.pence, cause: 'pflicht' },
                          { name: 'für die Äbtissin', amount: book.rent, cause: 'pflicht' },
                      ],
                  },
                  work: { ...book.work, service: serviceOf(village) + service.around },
              }
            : book
    );
}
