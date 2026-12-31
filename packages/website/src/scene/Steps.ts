import { styled } from '@linaria/react';

/** Buttons that leaf to the next one of the same kind. */
export const Steps = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.75rem;

    button {
        min-height: 44px;
        padding: 0 0.9rem;
        border: 2px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--surface-card);
        color: var(--ink-madder);
        font: inherit;
        font-weight: 700;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;
