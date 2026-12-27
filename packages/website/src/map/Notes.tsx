import { Certainty, SourceLink } from './Certainty.tsx';
import { Credits } from './Credits.tsx';
import { LandUseNote } from './LandUseNote.tsx';
import { ORIGINS } from './origins.ts';
import { PeopleNote } from './PeopleNote.tsx';

import type { LandShares } from './LandUseNote.tsx';
import type { Correction, Method, Source } from '@urbarium/data';

export interface NotesProps {
    landUse: LandShares;
    corrections: readonly Correction[];
    sources: Record<string, Source>;
    methods: readonly Pick<Method, 'id' | 'title'>[];
}

/** What the map rests on and where it guesses. */
export function Notes({ landUse, corrections, sources, methods }: NotesProps) {
    return (
        <>
            <PeopleNote people={landUse.residents} />
            <LandUseNote shares={landUse} />
            <h2>Belegt oder rekonstruiert?</h2>
            <p>
                Wo es Quellen gibt, folgt die Karte ihnen. Wo nicht, zeigt sie, was plausibel ist. Belegt ist nur die
                erste Art, die anderen sind Rekonstruktion:
            </p>
            <dl>
                {Object.values(ORIGINS).map(({ name, text }) => (
                    <div key={name}>
                        <dt>{name}</dt>
                        <dd>{text}</dd>
                    </div>
                ))}
            </dl>
            <p>
                <small>
                    Auf der Karte zeigt es der Rand: durchgehend ist belegt, gestrichelt oder gepunktet ist
                    rekonstruiert. Wie wahrscheinlich eine Angabe ist, steht nach dem Antippen in Prozent dabei. Das
                    sind begründete Einschätzungen nach festen Regeln, keine gemessenen Werte.
                </small>
            </p>
            <p>
                <small>
                    Wie ein Dorf oder Hof gezeichnet ist, ist typisch ergänzt und kein Abbild. Die Strohdächer sind eine
                    Annahme, für die noch eine Quelle fehlt. Bäume, Hügel, Figuren sind Zierde. Wappen sind echt, wo wir
                    sie gefunden haben, sonst sind Farbe und Buchstabe erfunden. Das Overlay sagt, welches es ist.
                </small>
            </p>
            <p>
                <small>
                    Die Optik folgt dem Teppich von Bayeux. Um 1300 war er schon über 200 Jahre alt, gestickt hätte man
                    da längst anders.
                </small>
            </p>
            <p>
                <small>
                    Bäche und Wege: nach der Uraufnahme von 1846. Rhein: nach Rudolf Straßer und Hans Scheller, sonst
                    nach der Uraufnahme. Gelände: Geobasis NRW.
                </small>
            </p>
            <Credits sources={Object.values(sources)} />
            <h2>So gehe ich vor</h2>
            <ul>
                {methods.map(({ id, title }) => (
                    <li key={id}>
                        <SourceLink href={`/vorgehen/${id}`}>{title}</SourceLink>
                    </li>
                ))}
            </ul>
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
