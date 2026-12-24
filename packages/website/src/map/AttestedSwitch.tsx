import { styled } from '@linaria/react';

import { Patch } from './LayerSwitches.tsx';
import { isAttested } from './origins.ts';

import type { Line, Place } from '@urbarium/data';
import type { CSSProperties } from 'react';

const Status = styled.output`
    display: block;
    margin: 0.5rem 0 1.5rem;
`;

interface AttestedSwitchProps {
    places: readonly Place[];
    lines: readonly Line[];
    checked: boolean;
    onToggle: () => void;
}

/** Hides every reconstruction, so that one sees how much of the map is known at all. */
export function AttestedSwitch({ places, lines, checked, onToggle }: AttestedSwitchProps) {
    const attested = places.filter(isAttested).length;
    return (
        <>
            <Patch style={{ '--patch-color': 'var(--ink-madder)' } as CSSProperties}>
                <input
                    checked={checked}
                    onChange={onToggle}
                    type="checkbox"
                />
                <span>Nur Belegtes zeigen</span>
            </Patch>
            <Status>
                {checked &&
                    `Belegt sind ${attested} von ${places.length} Orten und ${lines.filter(isAttested).length} von ${lines.length} Bächen und Straßen. Alles andere ist ausgeblendet, auch Wald und Feld.`}
                {checked && attested === 0 && ' Die Quellen sind noch nicht geprüft, deshalb ist die Karte leer.'}
            </Status>
        </>
    );
}
