import { styled } from '@linaria/react';
import { useEffect, useRef } from 'react';

import { Initial } from './Initial.tsx';

import type { KeyboardEvent, ReactNode } from 'react';

export interface Selection {
    kind: 'place' | 'line' | 'person' | 'family' | 'field';
    id: string;
}

const Card = styled.dialog`
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    border: 0;
    color: inherit;
    overflow-y: auto;
    padding: 1rem;
    background: var(--surface-card);
    box-shadow: inherit;

    header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
    }

    h2 {
        margin: 0;
        color: var(--ink-vermilion);
        font:
            400 1.6rem/1.15 'Uncial Antiqua',
            Georgia,
            serif;
        overflow-wrap: anywhere;
    }

    h2:focus {
        outline: none;
    }

    h2:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 4px;
    }

    p,
    dl {
        margin: 0 0 0.75rem;
    }

    dt {
        color: var(--ink-madder);
        font-weight: 700;
    }

    dd {
        margin: 0 0 0.6rem;
    }

    small {
        display: block;
        font-size: 1rem;
    }
`;

const Close = styled.button`
    flex: none;
    width: 44px;
    height: 44px;
    margin-left: auto;
    border: 2.5px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--surface-card);
    box-shadow: inset 0 0 0 2.5px var(--yarn-gilt);
    color: var(--ink-madder);
    font:
        700 24px/1 Almendra,
        Georgia,
        serif;
    cursor: pointer;

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

interface InfoCardProps {
    name: string;
    onClose: () => void;
    children: ReactNode;
}

/** Lies over the list and tells about the selected thing. The map stays usable, so it is not modal. */
export function InfoCard({ name, onClose, children }: InfoCardProps) {
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        heading.current?.focus({ preventScroll: true });
    }, []);
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') onClose();
    };
    return (
        <Card
            aria-labelledby="info-name"
            onKeyDown={onKeyDown}
            open
        >
            <header>
                <Initial name={name} />
                <h2
                    ref={heading}
                    id="info-name"
                    tabIndex={-1}
                >
                    {name}
                </h2>
                <Close
                    aria-label="Schließen"
                    onClick={onClose}
                    type="button"
                >
                    ×
                </Close>
            </header>
            {children}
        </Card>
    );
}
