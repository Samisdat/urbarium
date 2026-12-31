import { css } from '@linaria/core';

/** On a phone the controls shrink to one narrow pill, so the map keeps the room. */
export const pill = css`
    @media (width < 800px) {
        display: grid;
        gap: 0;
        overflow: hidden;
        border: 1.5px solid var(--yarn-iron-gall);
        border-radius: 22px;
        background: var(--surface-card);
        box-shadow: 0 1px 4px color-mix(in oklab, var(--yarn-iron-gall) 40%, transparent);

        button {
            display: grid;
            width: 44px;
            min-width: 0;
            height: 44px;
            min-height: 0;
            padding: 0;
            border: 0;
            border-radius: 0;
            background: none;
            box-shadow: none;
            color: var(--ink-madder);
            font:
                700 24px/1 Almendra,
                Georgia,
                serif;
            cursor: pointer;
            place-items: center;
        }

        button + button {
            border-top: 1px solid var(--yarn-gilt);
        }

        button:focus-visible {
            border-radius: 20px;
            outline: 3px solid var(--ink-lapis);
            outline-offset: -4px;
        }

        button[aria-expanded='true'] {
            background: var(--ink-madder);
            color: var(--surface-card);
        }
    }
`;
