import { styled } from '@linaria/react';

export const Layout = styled.main`
    display: grid;

    /* On a phone the map has everything until somebody chooses something or asks for the list. */
    grid-template-rows: auto minmax(0, 1fr) auto;
    height: 100dvh;

    &[data-open='true'] {
        grid-template-rows: auto minmax(0, 11fr) minmax(0, 9fr) auto;
    }

    @media (width >= 800px) {
        grid-template-columns: minmax(0, 1fr) 27rem;

        &,
        &[data-open='true'] {
            grid-template-rows: auto minmax(0, 1fr) auto;
        }

        > svg {
            grid-column: 1 / -1;
        }
    }
`;

/** The place for the list and for the card that opens over it. */
export const Side = styled.div`
    position: relative;
    min-height: 0;
    border: solid var(--yarn-gilt);
    border-width: 4px 0 0;
    outline: 2.5px solid var(--yarn-iron-gall);
    background: var(--surface-card);
    box-shadow: inset 0 2.5px 0 var(--yarn-iron-gall);

    @media (width >= 800px) {
        border-width: 0 0 0 7px;
        box-shadow: inset 2.5px 0 0 var(--yarn-iron-gall);
    }

    @media (width < 800px) {
        &[data-open='false'] {
            display: none;
        }
    }
`;

/** Only a phone can close the list, elsewhere it stands beside the map. */
export const ListHead = styled.div`
    position: sticky;
    top: 0;
    float: right;

    @media (width >= 800px) {
        display: none;
    }
`;

export const Panel = styled.div`
    height: 100%;
    box-sizing: border-box;
    overflow-y: auto;
    padding: 1rem;

    &:focus {
        outline: none;
    }

    h1 {
        margin: 0;
        color: var(--ink-vermilion);
        font:
            400 2.1rem/1.2 'Uncial Antiqua',
            Georgia,
            serif;
    }

    h2 {
        margin: 0 0 0.5rem;
        color: var(--ink-madder);
        font:
            400 1.3rem/1.2 'Uncial Antiqua',
            Georgia,
            serif;
    }
`;
