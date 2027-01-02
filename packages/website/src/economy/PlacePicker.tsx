import { styled } from '@linaria/react';
import { useId } from 'react';

import { useEconomy } from './useEconomy.ts';

import type { Site } from '../scene/views.ts';

const Picker = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;

    select {
        min-height: 44px;
        max-width: 15rem;
        padding: 0 0.5rem;
        border: 2px solid var(--yarn-iron-gall);
        border-radius: 6px;
        background: var(--surface-card);
        color: var(--text-default);
        font: inherit;
        font-weight: 700;
    }

    select:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

const Options = ({ places }: { places: readonly Pick<Site, 'id' | 'name'>[] }) =>
    places.map(({ id, name }) => (
        <option
            key={id}
            value={id}
        >
            {name}
        </option>
    ));

interface PlacePickerProps {
    sites: readonly Site[];
    onTurn: (id: string) => void;
    /** One more choice above the villages: all of them together. */
    whole?: { name: string; isOn: boolean; onPick: () => void };
}

const WHOLE = 'alle';

/** All villages in one list, first those somebody can also see. */
export function PlacePicker({ sites, onTurn, whole }: PlacePickerProps) {
    const id = useId();
    const { ledger, outlines } = useEconomy();
    const computed = outlines.map(outline => ({ id: outline.id, name: outline.ledger.village }));
    return (
        <Picker>
            <label htmlFor={id}>Ort</label>
            <select
                id={id}
                onChange={({ target }) => (target.value === WHOLE ? whole?.onPick() : onTurn(target.value))}
                value={
                    whole?.isOn === true
                        ? WHOLE
                        : [...sites, ...computed].find(({ name }) => name === ledger.village)?.id
                }
            >
                {whole && <option value={WHOLE}>{whole.name}</option>}
                <optgroup label="Mit Luftbild und Plan">
                    <Options places={sites} />
                </optgroup>
                <optgroup label="Bisher nur gerechnet">
                    <Options places={computed} />
                </optgroup>
            </select>
        </Picker>
    );
}
