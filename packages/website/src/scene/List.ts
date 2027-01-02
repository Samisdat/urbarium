import { styled } from '@linaria/react';

/** Entries of the panel, a button each and small print below. */
export const List = styled.ul`
    margin: 0 0 1rem;
    padding: 0;
    list-style: none;

    li {
        padding: 0.35rem 0;
        border-bottom: 1px solid var(--yarn-gilt);
    }

    button {
        min-height: 44px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--text-link);
        font: inherit;
        font-size: 1.1rem;
        text-align: left;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }

    small {
        display: block;
        font-size: 0.95rem;
    }

    summary {
        min-height: 44px;
        color: var(--text-link);
        font-size: 0.95rem;
        line-height: 44px;
        cursor: pointer;
    }

    summary:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }

    details small {
        margin-bottom: 0.5rem;
    }
`;
