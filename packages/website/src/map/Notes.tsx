import { Certainty } from './Certainty.tsx';
import { LandUseNote } from './LandUseNote.tsx';
import { PeopleNote } from './PeopleNote.tsx';

import type { LandShares } from './LandUseNote.tsx';
import type { Correction, Source } from '@urbarium/data';

export interface NotesProps {
    landUse: LandShares;
    corrections: readonly Correction[];
    sources: Record<string, Source>;
}

/** What the map rests on and where it guesses. */
export function Notes({ landUse, corrections, sources }: NotesProps) {
    return (
        <>
            <PeopleNote people={landUse.einwohner} />
            <LandUseNote shares={landUse} />
            <p>
                <small>
                    Der Rand zeigt, wie sicher etwas ist: durchgehend belegt, gestrichelt erschlossen, gepunktet
                    vermutet. Wie wahrscheinlich eine einzelne Angabe ist, steht nach dem Antippen in Prozent dabei. Das
                    sind begründete Einschätzungen nach festen Regeln, keine gemessenen Werte. Bäume, Hügel, Figuren und
                    die Zeichen auf den Wappen sind Zierde.
                </small>
            </p>
            <p>
                <small>
                    Die Optik folgt dem Teppich von Bayeux. Um 1300 war er schon über 200 Jahre alt, gestickt hätte man
                    da längst anders.
                </small>
            </p>
            <p>
                <small>Bäche und Wege: nach der Uraufnahme von 1846. Gelände: Geobasis NRW.</small>
            </p>
            <h2>Anders als heute</h2>
            {corrections.map(({ id, name, reason, statement }) => (
                <p key={id}>
                    <strong>{name}:</strong> {reason}
                    <br />
                    <Certainty
                        sources={sources}
                        statement={statement}
                    />
                </p>
            ))}
        </>
    );
}
