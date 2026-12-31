import { styled } from '@linaria/react';

import type { Site } from './views.ts';

const Note = styled.output`
    position: absolute;
    display: block;
    top: 50%;
    left: 50%;
    z-index: 1;
    width: min(20rem, 80%);
    box-sizing: border-box;
    padding: 1rem;
    border: 2.5px solid var(--yarn-iron-gall);
    border-radius: 8px;
    background: var(--surface-card);
    text-align: center;
    transform: translate(-50%, -50%);

    span {
        display: block;
        margin-bottom: 0.75rem;
    }

    button {
        min-height: 44px;
        padding: 0 1rem;
        border: 2.5px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--ink-madder);
        color: var(--surface-card);
        font: inherit;
        cursor: pointer;
    }

    button:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 3px;
    }
`;

/** Views other than the map exist only where a scene is finished. */
export function MissingNote({ site, onGo }: { site: Site; onGo: () => void }) {
    return (
        <Note>
            <span>Hier ist noch nichts ausgearbeitet. Bisher gibt es diese Ansicht nur für {site.name}.</span>
            <button
                onClick={onGo}
                type="button"
            >
                Nach {site.name}
            </button>
        </Note>
    );
}
