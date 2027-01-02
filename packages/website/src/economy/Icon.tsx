import type { Good } from './book.ts';
import type { ReactNode } from 'react';

export const COLOURS: Record<Good, string> = {
    korn: 'var(--yarn-ochre)',
    vieh: 'var(--yarn-verdigris)',
    geld: 'var(--yarn-lapis)',
    arbeit: 'var(--yarn-madder)',
};
export const GOODS: Record<Good, string> = { korn: 'Korn', vieh: 'Vieh', geld: 'Geld', arbeit: 'Arbeit' };

const INK = 'var(--yarn-iron-gall)';
const CARD = 'var(--surface-card)';

/** A sheaf, a sheep, a coin and a person. They always stand next to a word. */
const SHAPES: Record<Good, ReactNode> = {
    korn: (
        <>
            <path d="M7 2q5 5 10 0l-3.400 9L18 22H6l4.400-11z" />
            <path
                d="M9.500 11.500h5"
                strokeWidth="2.6"
            />
        </>
    ),
    vieh: (
        <>
            <path
                d="M5 17v4M9 17v4M14 17v4M17 17v4"
                strokeWidth="2"
            />
            <ellipse
                cx="11"
                cy="13"
                fill={CARD}
                rx="8.5"
                ry="5.6"
            />
            <path
                d="M17 8.500q5-1 5 2.500t-4 3z"
                fill={INK}
            />
        </>
    ),
    geld: (
        <>
            <circle
                cx="12"
                cy="12"
                r="9"
            />
            <path
                d="M12 6v12M6 12h12"
                stroke={CARD}
                strokeWidth="2"
            />
        </>
    ),
    arbeit: (
        <>
            <circle
                cx="12"
                cy="6"
                r="4"
            />
            <path d="M4.500 22q0-11 7.500-11t7.500 11z" />
        </>
    ),
};

export function Icon({ good }: { good: Good }) {
    return (
        <svg
            aria-hidden="true"
            fill={COLOURS[good]}
            height="1.25em"
            stroke={INK}
            strokeWidth="1.4"
            style={{ verticalAlign: '-0.25em' }}
            viewBox="0 0 24 24"
            width="1.25em"
        >
            {SHAPES[good]}
        </svg>
    );
}
