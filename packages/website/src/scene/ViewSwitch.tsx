import { styled } from '@linaria/react';
import { useEffect, useRef, useState } from 'react';

import { pill } from '../map/pill.ts';
import { VIEWS } from './views.ts';

import type { ViewId } from './views.ts';

const Group = styled.fieldset`
    position: absolute;
    top: 12px;
    left: 50%;
    z-index: 2;
    display: flex;
    margin: 0;
    padding: 2.5px;
    border: 2.5px solid var(--yarn-iron-gall);
    border-radius: 8px;
    background: var(--yarn-gilt);
    transform: translateX(-50%);

    label {
        position: relative;
        display: grid;
        place-items: center;
        min-height: 44px;
        padding: 0 0.75rem;
        background: var(--surface-card);
        color: var(--text-default);
        font-size: 1.05rem;
        cursor: pointer;
    }

    label + label {
        border-left: 2.5px solid var(--yarn-iron-gall);
    }

    label:has(:checked) {
        background: var(--ink-madder);
        color: var(--surface-card);
        text-decoration: underline;
        text-underline-offset: 4px;
    }

    label:has(:focus-visible) {
        z-index: 1;
        outline: 3px solid var(--ink-lapis);
        outline-offset: 3px;
    }

    input {
        position: absolute;
        inset: 0;
        margin: 0;
        opacity: 0;
        cursor: pointer;
    }

    /* Folded into a button on a phone, and beside it once open. */
    @media (width < 800px) {
        inset: auto 64px 112px auto;
        flex-direction: column;
        border-width: 1.5px;
        transform: none;

        &:not([data-open='true']) {
            display: none;
        }

        label + label {
            border-top: 1px solid var(--yarn-gilt);
            border-left: 0;
        }
    }
`;

const hidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' } as const;

/** Gets the focus back once the list is closed. */
export const LIST_BUTTON = 'open-list';

const Tools = styled.div`
    @media (width >= 800px) {
        display: none;
    }

    @media (width < 800px) {
        position: absolute;
        right: 12px;
        bottom: 112px;
        z-index: 1;
    }
`;

const Icon = ({ path }: { path: string }) => (
    <svg
        aria-hidden="true"
        fill="none"
        height="24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
        width="24"
    >
        <path d={path} />
    </svg>
);
const LAYERS = 'M12 4 3 9l9 5 9-5zM3 14l9 5 9-5';
const SEARCH = 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.5 14.5 20 20';

interface ViewSwitchProps {
    view: ViewId;
    onChange: (view: ViewId) => void;
    /** On a phone the list stays away until somebody asks for it. */
    isListOpen: boolean;
    onToggleList: () => void;
}

/** Changes how the same ground is shown. The place and the zoom stay (ADR 0006). */
export function ViewSwitch({ view, onChange, isListOpen, onToggleList }: ViewSwitchProps) {
    const [isOpen, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const opener = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!isOpen) return undefined;
        root.current?.querySelector<HTMLElement>(':checked')?.focus();
        const onPointerDown = ({ target }: PointerEvent) => {
            if (target instanceof Node && root.current?.contains(target) !== true) setOpen(false);
        };
        addEventListener('pointerdown', onPointerDown);
        return () => removeEventListener('pointerdown', onPointerDown);
    }, [isOpen]);
    const close = () => {
        opener.current?.focus();
        setOpen(false);
    };
    return (
        <div ref={root}>
            <Tools className={pill}>
                <button
                    ref={opener}
                    aria-expanded={isOpen}
                    aria-label="Ansicht wechseln"
                    onClick={() => setOpen(!isOpen)}
                    type="button"
                >
                    <Icon path={LAYERS} />
                </button>
                <button
                    aria-expanded={isListOpen}
                    aria-label="Liste und Suche"
                    id={LIST_BUTTON}
                    onClick={onToggleList}
                    type="button"
                >
                    <Icon path={SEARCH} />
                </button>
            </Tools>
            <Group
                data-open={isOpen}
                onKeyDown={event => {
                    if (event.key === 'Escape') close();
                }}
            >
                <legend style={hidden}>Ansicht</legend>
                {VIEWS.map(({ id, name }) => (
                    <label key={id}>
                        <input
                            checked={id === view}
                            name="ansicht"
                            onChange={() => onChange(id)}
                            // The arrow keys click too, but then somebody may want to go on.
                            onClick={({ detail }) => {
                                if (detail > 0 && isOpen) close();
                            }}
                            type="radio"
                        />
                        {name}
                    </label>
                ))}
            </Group>
        </div>
    );
}
