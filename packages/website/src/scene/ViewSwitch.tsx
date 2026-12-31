import { styled } from '@linaria/react';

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
`;

const hidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' } as const;

interface ViewSwitchProps {
    view: ViewId;
    onChange: (view: ViewId) => void;
}

/** Changes how the same ground is shown. The place and the zoom stay (ADR 0006). */
export function ViewSwitch({ view, onChange }: ViewSwitchProps) {
    return (
        <Group>
            <legend style={hidden}>Ansicht</legend>
            {VIEWS.map(({ id, name }) => (
                <label key={id}>
                    <input
                        checked={id === view}
                        name="ansicht"
                        onChange={() => onChange(id)}
                        type="radio"
                    />
                    {name}
                </label>
            ))}
        </Group>
    );
}
