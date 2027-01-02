import { styled } from '@linaria/react';

import type { Site, Sites } from './views.ts';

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
interface MissingNoteProps {
    sites: Sites;
    /** The nearest one. */
    site: Site;
    onGo: () => void;
}

export function MissingNote({ sites, site, onGo }: MissingNoteProps) {
    const names = sites.map(({ name }) => name);
    const all = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} und ${names.at(-1)}`;
    return (
        <Note>
            <span>Hier ist noch nichts ausgearbeitet. Bisher gibt es diese Ansicht nur für {all}.</span>
            <button
                onClick={onGo}
                type="button"
            >
                Nach {site.name}
            </button>
        </Note>
    );
}
