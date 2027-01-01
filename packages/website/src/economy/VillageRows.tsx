import { styled } from '@linaria/react';
import { useEffect, useRef } from 'react';

import { count, tonnes } from './amounts.ts';
import { coverOf } from './book.ts';
import { useEconomy } from './useEconomy.ts';

import type { Book } from './book.ts';

/** The scale ends here, so a rich farm does not make all others small. */
const MOST = 1.7;

const Rows = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;

    /* Keeps the numbers clear of the buttons that float on a phone. */
    @media (width < 800px) {
        margin-right: 3rem;
    }

    button {
        display: grid;
        grid-template-columns: 8rem 1fr 3.25rem;
        gap: 0.5rem;
        align-items: center;
        box-sizing: border-box;
        width: 100%;
        min-height: 56px;
        padding: 0.25rem 0.5rem;
        border: 2px solid transparent;
        border-radius: 6px;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
    }

    button:hover {
        border-color: var(--yarn-iron-gall);
    }

    button[aria-current='true'] {
        border-color: var(--yarn-iron-gall);
        background: var(--surface-card);
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
    }

    small {
        display: block;
        font-size: 1rem;
    }

    strong:last-child {
        text-align: right;
    }

    [data-short='true'] {
        color: var(--ink-vermilion);
    }
`;

const Track = styled.span`
    position: relative;
    display: block;
    height: 28px;
    border-radius: 4px;
    background: var(--surface-card);

    i {
        position: absolute;
        top: 0;
        bottom: 0;
        border-radius: 4px;
    }

    /* What a house needs. */
    &::after {
        content: '';
        position: absolute;
        top: -4px;
        bottom: -4px;
        left: calc(100% / 1.7);
        border-left: 3px solid var(--yarn-iron-gall);
    }
`;

const percent = (value: number) => `${(Math.min(value, MOST) / MOST) * 100}%`;

function Row({ book, isCurrent, onOpen }: { book: Book; isCurrent: boolean; onOpen: () => void }) {
    const { harvest } = useEconomy();
    const row = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (isCurrent) row.current?.scrollIntoView({ block: 'nearest' });
    }, [isCurrent]);
    const { need, have, wage } = coverOf(book, harvest);
    const share = (have + wage) / need;
    const isShort = share < 0.9;
    return (
        <li>
            <button
                ref={row}
                aria-current={isCurrent}
                onClick={onOpen}
                type="button"
            >
                <span>
                    <strong>{book.name}</strong>
                    {book.rank !== book.name && <small>{book.craft ? `${book.rank}, ${book.craft}` : book.rank}</small>}
                </span>
                <Track aria-hidden="true">
                    <i
                        style={{
                            left: 0,
                            width: percent(have / need),
                            background: isShort ? 'var(--yarn-madder)' : 'var(--yarn-ochre)',
                        }}
                    />
                    <i
                        style={{
                            left: percent(have / need),
                            width: percent(wage / need),
                            background:
                                'repeating-linear-gradient(45deg, var(--yarn-madder) 0 4px, var(--surface-card) 4px 7px)',
                        }}
                    />
                </Track>
                <strong data-short={isShort}>{count(share * 100)} %</strong>
            </button>
        </li>
    );
}

interface VillageRowsProps {
    onOpen: (id: string) => void;
    selected: string | undefined;
}

/** Every household as a store of grain, filled up to what it needs or not. */
export function VillageRows({ onOpen, selected }: VillageRowsProps) {
    const { ledger, harvest } = useEconomy();
    const books = ledger.books.filter(({ till }) => till === 'dorf');
    const all = books.map(book => coverOf(book, harvest));
    const need = all.reduce((sum, cover) => sum + cover.need, 0);
    const have = all.reduce((sum, cover) => sum + cover.have + cover.wage, 0);
    return (
        <>
            <h2>Wer satt wird</h2>
            <p>
                Der Strich ist der Bedarf von Menschen und Pferden, der Balken das Korn dafür. Saat und Abgaben sind
                schon weg. Gestreift ist der Tagelohn im Dorf.
            </p>
            <Rows>
                {books.map(book => (
                    <Row
                        key={book.id}
                        book={book}
                        isCurrent={book.id === selected}
                        onOpen={() => onOpen(book.id)}
                    />
                ))}
            </Rows>
            <p>
                Zusammen brauchen sie {tonnes(need)} Korn im Jahr und haben {tonnes(have)}. Milch, Eier, Fleisch und
                Garten sind nicht gerechnet.
                {ledger.missing.map(({ name }) => ` ${name}: noch ohne Bilanz.`)}
            </p>
        </>
    );
}
