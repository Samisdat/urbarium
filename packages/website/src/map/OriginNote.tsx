import { isAttested, ORIGINS, verdictOf } from './origins.ts';

import type { Origin, Statement } from '@urbarium/data';

interface OriginNoteProps {
    entry: { origin: Origin };
    /** Everything that has to be certain before the entry counts as attested. */
    statements: readonly Statement[];
}

const ATTESTED = 90;

/** Stands on top of every card: attested or reconstructed, and why (ADR 0022). */
export function OriginNote({ entry, statements }: OriginNoteProps) {
    const { name, text } = ORIGINS[entry.origin];
    const awaitsCheck = !isAttested(entry) && statements.every(({ whenChecked }) => whenChecked >= ATTESTED);
    return (
        <p>
            <strong>{verdictOf(entry)}.</strong> {!isAttested(entry) && `${name}: `}
            {text}
            {awaitsCheck && ' Sind die Quellen geprüft, gilt es als belegt.'}
        </p>
    );
}
