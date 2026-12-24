import { styled } from '@linaria/react';

import { verdictOf } from './origins.ts';

import type { Origin } from '@urbarium/data';

const List = styled.ul`
    margin: 0 0 1.5rem;
    padding: 0;
    border-bottom: 1px solid var(--yarn-ochre);
    list-style: none;
`;

const EntryButton = styled.button`
    display: flex;
    align-items: center;
    gap: 1rem;
    width: 100%;
    min-height: 48px;
    padding: 0.5rem 0.25rem;
    border: 0;
    border-top: 1px solid var(--yarn-ochre);
    background: none;
    color: inherit;
    font:
        400 1.15rem/1.3 'Uncial Antiqua',
        Georgia,
        serif;
    text-align: left;
    cursor: pointer;

    span {
        margin-left: auto;
        font:
            400 1.05rem/1.2 Almendra,
            Georgia,
            serif;
    }

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: -2px;
    }
`;

interface EntryListProps {
    entries: readonly { id: string; name: string; origin: Origin }[];
    onSelect: (id: string) => void;
}

/** Everything one can tap on the map, for keyboard and screen reader (ADR 0013). */
export function EntryList({ entries, onSelect }: EntryListProps) {
    return (
        <List>
            {entries.map(({ id, name, origin }) => (
                <li key={id}>
                    <EntryButton
                        aria-haspopup="dialog"
                        onClick={() => onSelect(id)}
                        type="button"
                    >
                        {name}
                        <span>{verdictOf({ origin })}</span>
                    </EntryButton>
                </li>
            ))}
        </List>
    );
}
