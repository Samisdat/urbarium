import { styled } from '@linaria/react';

import { verdictOf } from './origins.ts';

import type { Line } from '@urbarium/data';
import type { CSSProperties } from 'react';

/** Lines are switched in groups. */
const LAYERS = [
    { id: 'gewaesser', name: 'Gewässer', kinds: ['fluss', 'bach'], color: 'var(--ink-lapis)' },
    { id: 'strassen', name: 'Kölnische Landstraße', kinds: ['strasse'], color: 'var(--ink-vermilion)' },
    { id: 'wege', name: 'Wege', kinds: ['weg'], color: 'var(--ink-verdigris)' },
] as const satisfies readonly { id: string; name: string; kinds: readonly Line['kind'][]; color: string }[];

export type LayerId = (typeof LAYERS)[number]['id'];

export const layerOf = (kind: Line['kind']): LayerId | undefined =>
    LAYERS.find(({ kinds }) => (kinds as readonly Line['kind'][]).includes(kind))?.id;

const Group = styled.fieldset`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0 0 0.5rem;
    padding: 0;
    border: 0;

    legend {
        margin-bottom: 0.5rem;
        padding: 0;
        color: var(--ink-madder);
        font:
            400 1.3rem/1.2 'Uncial Antiqua',
            Georgia,
            serif;
    }
`;

/** An embroidered patch with a golden seam. The check mark shows the state without colour. */
export const Patch = styled.label`
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 0.6rem;
    min-height: 52px;
    padding: 0.25rem 0.9rem;
    border: 2.5px solid var(--yarn-iron-gall);
    border-radius: 6px;
    background: var(--patch-color);
    box-shadow: inset 0 0 0 2.5px var(--yarn-gilt);
    color: var(--surface-card);
    line-height: 1.15;
    cursor: pointer;

    &:has(input:not(:checked)) {
        background: var(--surface-map);
        color: var(--text-default);
    }

    &:has(input:focus-visible) {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 3px;
    }

    input {
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: var(--ink-gilt);
    }

    small {
        display: block;
        font-size: 0.95rem;
    }
`;

interface LayerSwitchesProps {
    lines: readonly Line[];
    hidden: ReadonlySet<LayerId>;
    onToggle: (id: LayerId) => void;
}

const verdictsOf = (id: LayerId, lines: readonly Line[]) =>
    [...new Set(lines.filter(({ kind }) => layerOf(kind) === id).map(verdictOf))].join(', ');

export function LayerSwitches({ lines, hidden, onToggle }: LayerSwitchesProps) {
    return (
        <Group>
            <legend>Auf der Karte</legend>
            {LAYERS.map(({ id, name, color }) => {
                return (
                    <Patch
                        key={id}
                        style={{ '--patch-color': color } as CSSProperties}
                    >
                        <input
                            checked={!hidden.has(id)}
                            onChange={() => onToggle(id)}
                            type="checkbox"
                        />
                        <span>
                            {name}
                            <small>{verdictsOf(id, lines)}</small>
                        </span>
                    </Patch>
                );
            })}
        </Group>
    );
}
