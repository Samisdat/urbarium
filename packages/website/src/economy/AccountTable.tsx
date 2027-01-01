import { styled } from '@linaria/react';

import { count } from './amounts.ts';
import { freeDays, grainOfKind, restOf } from './book.ts';
import { useEconomy } from './useEconomy.ts';

import type { Book, Harvest, Till } from './book.ts';

const Scroll = styled.section`
    overflow-x: auto;
    border: 2px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--surface-card);

    table {
        border-collapse: collapse;
        width: 100%;
    }

    th,
    td {
        padding: 0.35rem 0.6rem;
        border-bottom: 1px solid var(--yarn-gilt);
        font-variant-numeric: tabular-nums;
        text-align: right;
        white-space: nowrap;
    }

    tr > :first-child {
        position: sticky;
        left: 0;
        min-width: 7.5rem;
        background: var(--surface-card);
        text-align: left;
        white-space: normal;
    }

    tbody > tr:first-child th {
        padding-top: 0.9rem;
        color: var(--ink-madder);
    }

    tr[data-sum='true'] > * {
        border-top: 2px solid var(--yarn-iron-gall);
        font-weight: 700;
    }

    td[data-short='true'] {
        color: var(--ink-vermilion);
        font-weight: 700;
    }

    button {
        min-height: 44px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--text-link);
        font: inherit;
        text-align: left;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
    }
`;

interface Column {
    title: string;
    digits: number;
    of: (book: Book, harvest: Harvest) => number;
}

const grain = (title: string, ...kinds: Parameters<typeof grainOfKind>[1][]): Column => ({
    title,
    digits: 2,
    of: (book, harvest) => grainOfKind(book.grain[harvest], ...kinds),
});

/** From left to right the sum that ends in what is left. */
const COLUMNS: readonly Column[] = [
    { title: 'Menschen', digits: 0, of: ({ people }) => people },
    grain('+ Ernte', 'ernte'),
    grain('− Saat', 'saat'),
    grain('− Zehnt', 'zehnt'),
    grain('+ Lieferung, Gewerk', 'lieferung', 'gewerk'),
    grain('+ Tagelohn', 'lohn'),
    grain('− Pacht, Lohn', 'abgabe'),
    grain('− Gewerke', 'zahlung'),
    grain('− Verbrauch', 'essen', 'pferde'),
    { title: '= Rest Korn', digits: 2, of: (book, harvest) => restOf(book.grain[harvest]) },
    { title: 'Zins in Pf', digits: 0, of: ({ rent }) => rent },
    { title: 'Tage frei', digits: 0, of: freeDays },
];
const REST = '= Rest Korn';

const TILLS: readonly { till: Till; title: (village: string) => string }[] = [
    { till: 'dorf', title: village => `Dorf ${village}` },
    { till: 'hof', title: () => 'Hof des Grundherrn' },
    { till: 'ritter', title: () => 'Ritter' },
];

const Cells = ({ values }: { values: readonly number[] }) =>
    COLUMNS.map(({ title, digits }, index) => {
        const value = values[index] ?? 0;
        return (
            <td
                key={title}
                data-short={title === REST && value < -0.05}
            >
                {value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })}
            </td>
        );
    });

/** All numbers at once, to check them. */
export function AccountTable({ onOpen }: { onOpen: (id: string) => void }) {
    const { ledger, harvest } = useEconomy();
    const { village, books, missing } = ledger;
    const valuesOf = (book: Book) => COLUMNS.map(({ of }) => of(book, harvest));
    return (
        <>
            <h2>Rechnungsbuch</h2>
            <p>Korn in Tonnen im Jahr. Tippe auf einen Namen, dann siehst du sein Hofblatt.</p>
            <Scroll aria-label="Rechnungsbuch">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Haushalt</th>
                            {COLUMNS.map(({ title }) => (
                                <th
                                    key={title}
                                    scope="col"
                                >
                                    {title}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    {TILLS.map(({ till, title }) => {
                        const mine = books.filter(book => book.till === till);
                        if (mine.length === 0) return null;
                        const rows = mine.map(valuesOf);
                        return (
                            <tbody key={till}>
                                <tr>
                                    <th
                                        colSpan={COLUMNS.length + 1}
                                        scope="rowgroup"
                                    >
                                        {title(village)}
                                    </th>
                                </tr>
                                {mine.map(book => (
                                    <tr key={book.id}>
                                        <th scope="row">
                                            <button
                                                onClick={() => onOpen(book.id)}
                                                type="button"
                                            >
                                                {book.name}
                                            </button>
                                        </th>
                                        <Cells values={valuesOf(book)} />
                                    </tr>
                                ))}
                                {mine.length > 1 && (
                                    <tr data-sum="true">
                                        <th scope="row">Summe</th>
                                        <Cells
                                            values={COLUMNS.map((_, index) =>
                                                rows.reduce((sum, row) => sum + (row[index] ?? 0), 0)
                                            )}
                                        />
                                    </tr>
                                )}
                            </tbody>
                        );
                    })}
                </table>
            </Scroll>
            {missing.map(({ name, amount }) => (
                <p key={name}>
                    {name} hat noch keine Bilanz. Für die Gewerke im Dorf gibt er {count(amount, 2)} t.
                </p>
            ))}
            <p>
                Gerechnet sind Ernte, Saat, Zehnt und Verbrauch. Alles andere ist angenommen. Die Gründe stehen in den
                Hofblättern.
            </p>
        </>
    );
}
