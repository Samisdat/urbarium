import { styled } from '@linaria/react';

const Field = styled.search`
    display: block;
    margin: 0 0 1rem;

    label {
        display: block;
        color: var(--ink-madder);
        font-weight: 700;
    }

    input {
        box-sizing: border-box;
        width: 100%;
        min-height: 44px;
        padding: 0.4rem 0.6rem;
        border: 2.5px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--surface-card);
        color: inherit;
        font: inherit;
    }

    input:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }

    p {
        margin: 0.25rem 0 0;
        min-height: 1.5em;
    }
`;

interface SearchFieldProps {
    query: string;
    /** How many entries are left, undefined while nobody searches. */
    hits: number | undefined;
    onChange: (query: string) => void;
}

const hitText = (hits: number) => (hits === 1 ? '1 Treffer' : `${hits === 0 ? 'Keine' : hits} Treffer`);

export function SearchField({ query, hits, onChange }: SearchFieldProps) {
    return (
        <Field>
            <label htmlFor="search">Ort, Person oder Familie suchen</label>
            <input
                autoComplete="off"
                id="search"
                onChange={event => onChange(event.target.value)}
                type="search"
                value={query}
            />
            <p aria-live="polite">{hits !== undefined && hitText(hits)}</p>
        </Field>
    );
}
