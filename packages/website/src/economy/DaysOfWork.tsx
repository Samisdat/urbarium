import { styled } from '@linaria/react';
import { useId, useState } from 'react';

import { count, days } from './amounts.ts';
import { coverOf, freeDays, sumOf } from './book.ts';
import { COLOURS } from './Icon.tsx';
import { useEconomy } from './useEconomy.ts';

import type { Book } from './book.ts';

/** Tonnes of grain for a day of work, the same as in the model of the data. */
const WAGE = 0.005;
const STEP = 5;
/** Days that one figure stands for. */
const FIGURE = 25;

const Row = styled.div`
    display: grid;
    grid-template-columns: 8rem 1fr;
    gap: 0.5rem;
    padding: 0.35rem 0;
    border-bottom: 1px solid var(--yarn-gilt);

    span:last-child {
        display: flex;
        flex-wrap: wrap;
        align-content: center;
    }
`;

const Slider = styled.div`
    margin-top: 0.75rem;

    input {
        width: 100%;
        height: 44px;
        margin: 0;
        accent-color: var(--yarn-madder);
    }

    input:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

const Figure = ({ fill, size }: { fill: string; size: number }) => (
    <svg
        aria-hidden="true"
        fill={fill}
        height={size}
        stroke="var(--yarn-iron-gall)"
        viewBox="0 0 24 24"
        width={size}
    >
        <circle
            cx="12"
            cy="6"
            r="4.5"
        />
        <path d="M4 23q0-12 8-12t8 12z" />
    </svg>
);

const figures = (amount: number, fill: string, size = 20) =>
    Array.from({ length: Math.round(amount) }, (_, index) => `${fill} ${index}`).map(key => (
        <Figure
            key={key}
            fill={fill}
            size={size}
        />
    ));

function Group({ name, amount, fill }: { name: string; amount: number; fill: string }) {
    return (
        <Row>
            <span>
                {name}
                <br />
                <strong>{count(amount)} Tage</strong>
            </span>
            <span>{figures(amount / FIGURE, fill)}</span>
        </Row>
    );
}

/** Somebody with little land lives from his hands. How many get enough to eat depends on the days he is paid for. */
export function DaysOfWork({ book }: { book: Book }) {
    const { harvest } = useEconomy();
    const { need, have, wage } = coverOf(book, harvest);
    const free = Math.floor(freeDays(book) / STEP) * STEP;
    const here = days(wage / WAGE);
    const [paid, setPaid] = useState(Math.min(here, free));
    const id = useId();
    const eats = need / book.people;
    const fed = Math.min(book.people, (have + paid * WAGE) / eats);
    const full = Math.floor(fed + 0.05);
    const enough = days(Math.max(0, need - have) / WAGE);
    const craft = book.work.days.find(({ name }) => name === book.craft);
    return (
        <details>
            <summary>Tage selbst verteilen</summary>
            <p>Jede Figur steht für {FIGURE} Tage im Jahr. Verschiebe den Regler: Wie viele werden satt?</p>
            <Group
                amount={sumOf(book.work.days) - (craft?.amount ?? 0)}
                fill="var(--yarn-weld)"
                name="Haus, Acker, Vieh"
            />
            {craft !== undefined && (
                <Group
                    amount={craft.amount}
                    fill="var(--yarn-gilt)"
                    name={craft.name}
                />
            )}
            <Group
                amount={Math.min(paid, here)}
                fill={COLOURS.arbeit}
                name="Lohn im Dorf"
            />
            <Group
                amount={Math.max(0, paid - here)}
                fill={COLOURS.geld}
                name="Lohn woanders"
            />
            <Group
                amount={free - paid}
                fill="var(--surface-card)"
                name="Noch frei"
            />
            <Slider>
                <label htmlFor={id}>
                    Tage im Lohn: <strong>{paid}</strong>
                </label>
                <input
                    id={id}
                    max={free}
                    min={0}
                    onChange={event => setPaid(Number(event.target.value))}
                    step={STEP}
                    type="range"
                    value={paid}
                />
            </Slider>
            <p>
                {figures(full, COLOURS.korn, 32)}
                {figures(book.people - full, 'var(--surface-card)', 32)}
            </p>
            <output htmlFor={id}>
                <strong>
                    {full} von {book.people} satt.
                </strong>{' '}
                Für alle braucht es {enough} Tage Lohn.{' '}
                {here === 0 ? 'Im Dorf gibt es in diesem Jahr keinen.' : `Im Dorf gibt es davon ${here}.`}
            </output>
        </details>
    );
}
