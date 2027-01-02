import { styled } from '@linaria/react';

import type { ReactNode } from 'react';

/** The ground of a view that is no map. */
export const Page = styled.div`
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    overflow: auto;
    padding: 0.75rem 1rem 13rem;
    background: var(--surface-map);
    line-height: 1.3;

    /* The switch of the views lies above. */
    @media (width >= 800px) {
        top: 4.75rem;
        padding: 0.25rem 2rem 3rem;
    }

    > div {
        max-width: 46rem;
        margin: 0 auto;
    }

    h2 {
        margin: 0.75rem 0 0.25rem;
        color: var(--ink-vermilion);
        font:
            400 1.5rem/1.15 'Uncial Antiqua',
            Georgia,
            serif;
    }

    p {
        margin: 0.25rem 0 0.75rem;
    }
`;

/** The controls above a sheet. */
export const Bar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 1.25rem;
`;

/** Buttons of which one is pressed. */
export const Choice = styled.fieldset`
    display: flex;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;

    button {
        min-height: 44px;
        padding: 0 0.75rem;
        border: 2px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--surface-card);
        color: var(--text-default);
        font: inherit;
        cursor: pointer;
    }

    button[aria-pressed='true'] {
        background: var(--yarn-iron-gall);
        color: var(--surface-card);
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

interface OptionProps {
    isOn: boolean;
    onClick: () => void;
    children: ReactNode;
}

export const Option = ({ isOn, onClick, children }: OptionProps) => (
    <button
        aria-pressed={isOn}
        onClick={onClick}
        type="button"
    >
        {children}
    </button>
);
