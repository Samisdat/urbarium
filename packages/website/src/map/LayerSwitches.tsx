import { styled } from '@linaria/react';

import type { Line } from '@urbarium/data';

const Group = styled.fieldset`
    margin: 0 0 1.5rem;
    padding: 0;
    border: 0;

    legend {
        margin-bottom: 0.25rem;
        padding: 0;
        font-size: 1.25rem;
        font-weight: 600;
    }

    label {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-height: 44px;
        cursor: pointer;
    }

    input {
        width: 22px;
        height: 22px;
        margin: 0;
        accent-color: var(--ink-madder);
    }

    input:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }

    small {
        margin-left: auto;
        font-size: 1rem;
    }
`;

interface LayerSwitchesProps {
    lines: readonly Line[];
    hidden: ReadonlySet<string>;
    onToggle: (id: string) => void;
}

export function LayerSwitches({ lines, hidden, onToggle }: LayerSwitchesProps) {
    return (
        <Group>
            <legend>Ebenen</legend>
            {lines.map(({ id, name, level }) => (
                <label key={id}>
                    <input
                        checked={!hidden.has(id)}
                        onChange={() => onToggle(id)}
                        type="checkbox"
                    />
                    {name}
                    <small>{level}</small>
                </label>
            ))}
        </Group>
    );
}
