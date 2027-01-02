import { sumOf } from './book.ts';

import type { Book, Entry } from './book.ts';
import type { Estate } from '@urbarium/data';

const isService = ({ name }: Entry) => name.startsWith('Dienste');
/** Pence and days that a village owes, whoever gets them. */
export const rentOf = (books: readonly Book[]) => books.reduce((sum, { rent }) => sum + rent, 0);
export const serviceOf = (books: readonly Book[]) => sumOf(books.flatMap(({ work }) => work.days.filter(isService)));

/** Rent and days of the village and the farms around go to the manor, and the rent goes on to its lord (ADR 0051). */
export function throughManor(houses: readonly Book[], { rent, service }: Estate): Book[] {
    const books = houses.map(book =>
        book.house === 'bauer'
            ? {
                  ...book,
                  work: {
                      ...book.work,
                      days: [
                          ...book.work.days.filter(entry => !isService(entry)),
                          { name: 'Dienste auf dem Hof', amount: service.days },
                      ],
                  },
              }
            : book
    );
    const village = books.filter(({ till }) => till === 'dorf');
    const pence = rentOf(village);
    return books.map(book =>
        book.till === 'hof'
            ? {
                  ...book,
                  money: {
                      in: [
                          ...book.money.in,
                          { name: 'Zins des Dorfs', amount: pence },
                          { name: 'Zins aus dem Umland', amount: rent.pence },
                      ],
                      out: [
                          ...book.money.out,
                          { name: 'dieser Zins an das Stift', amount: pence + rent.pence },
                          { name: 'für die Äbtissin', amount: book.rent },
                      ],
                  },
                  work: { ...book.work, service: serviceOf(village) + service.around },
              }
            : book
    );
}
