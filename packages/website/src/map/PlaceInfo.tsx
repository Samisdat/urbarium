import { styled } from '@linaria/react';

import { Certainty } from './Certainty.tsx';
import { EntryLink } from './EntryLink.tsx';
import { MentionFact } from './MentionFact.tsx';
import { people, shieldOf } from './motifs.ts';
import { OriginNote } from './OriginNote.tsx';
import { PeopleHere } from './PeopleHere.tsx';
import { spaceOf } from './precision.ts';
import { Shield } from './Shield.tsx';

import type { Directory } from './directory.ts';
import type { Lord, Place, Right, Trade } from '@urbarium/data';

const LordName = styled.dd`
    display: flex;
    align-items: center;
    gap: 0.6rem;

    svg {
        flex: none;
    }
`;

interface PlaceInfoProps {
    place: Place;
    places: readonly Place[];
    lords: Record<string, Lord>;
    directory: Directory;
    /** Only what concerns this place. */
    trade: readonly Trade[];
}

const KINDS: Record<Place['kind'], string> = {
    stadt: 'Stadt',
    dorf: 'Dorf',
    weiler: 'Weiler',
    hof: 'Hof',
    pfarrkirche: 'Pfarrkirche',
    kloster: 'Kloster',
    stift: 'Stift',
    synagoge: 'Synagoge',
    burg: 'Burg',
    ruine: 'Ruine',
    muehle: 'Mühle',
    rheinzoll: 'Rheinzoll',
    landzoll: 'Landzoll',
    gericht: 'Gericht',
    richtstaette: 'Richtstätte',
    bergwerk: 'Bergwerk',
};
const RIGHTS: Record<Right['kind'], string> = { stadt: 'Stadt', oberhof: 'Oberhof', gericht: 'Gericht' };

function lordTerm(kind: Place['kind']): string {
    if (kind.endsWith('zoll')) return 'Zollherr';
    return kind === 'gericht' || kind === 'richtstaette' ? 'Gerichtsherr' : 'Grundherr';
}

function LordFact({ place, lords, directory }: Omit<PlaceInfoProps, 'places' | 'trade'>) {
    const lord = place.lord && lords[place.lord.name];
    return (
        <>
            <dt>{lordTerm(place.kind)}</dt>
            <LordName>
                <Shield markup={shieldOf(place, lords)} />
                {place.lord && lord ? (
                    <span>
                        {lord.family === undefined ? (
                            lord.name
                        ) : (
                            <EntryLink
                                directory={directory}
                                to={{ kind: 'family', id: lord.family }}
                            />
                        )}
                        , genannt {place.lord.when}
                        <small>{lord.arms ? `Wappen: ${lord.arms.text}` : 'Das Wappen ist erfunden.'}</small>
                    </span>
                ) : (
                    'noch unbekannt'
                )}
            </LordName>
            {place.lord && (
                <dd>
                    <Certainty
                        sources={directory.sources}
                        statement={place.lord.statement}
                    />
                </dd>
            )}
        </>
    );
}

function ResidentsFact({ place, places, directory }: Omit<PlaceInfoProps, 'lords' | 'trade'>) {
    const elsewhere = places.find(({ id }) => id === place.residentsAt);
    if (place.residents === undefined && elsewhere === undefined) return null;
    return (
        <>
            <dt>Einwohner</dt>
            <dd>
                {elsewhere && `Hier wohnte niemand. Der Pfarrer zählt zu ${elsewhere.name}.`}
                {place.residents && (
                    <>
                        {people(place.residents.range)}, geschätzt
                        <Certainty
                            sources={directory.sources}
                            statement={place.residents.statement}
                        />
                    </>
                )}
            </dd>
        </>
    );
}

function kindText({ kind, kindAssumed }: Place): string {
    return kindAssumed === undefined ? KINDS[kind] : `Vermutlich ${KINDS[kind]}. ${kindAssumed}`;
}

function positionText({ resolution }: Place): string {
    const text = 'Höchstens 200 m vom Punkt auf der Karte entfernt.';
    if (resolution === undefined) return `${text} Eine alte Quelle dafür gibt es nicht.`;
    return `${text} Die genaueste alte Quelle ${spaceOf(resolution)}.`;
}

function fairText({ day, year, weekday, afterEaster, reason }: NonNullable<Place['fair']>): string {
    const distance = `${Math.abs(afterEaster)} Tage ${afterEaster < 0 ? 'vor' : 'nach'} Ostern`;
    return `${day}, im Jahr ${year} ein ${weekday}, ${distance}. ${reason}`;
}

export function PlaceInfo({ place, places, lords, directory, trade }: PlaceInfoProps) {
    const { sources } = directory;
    const facts = [
        { term: 'Um 1300 schon da', text: kindText(place), statement: place.existence },
        ...place.rights.map(({ kind, when, statement }) => ({
            term: 'Recht',
            text: `${RIGHTS[kind]}, genannt ${when}`,
            statement,
        })),
        { term: 'Lage', text: positionText(place), statement: place.position },
        ...(place.churchyard
            ? [{ term: 'Kirchhof', text: place.churchyard.reason, statement: place.churchyard.statement }]
            : []),
        ...(place.patron
            ? [
                  {
                      term: 'Patron',
                      text: `${place.patron.name}. ${place.patron.reason}`,
                      statement: place.patron.statement,
                  },
              ]
            : []),
        ...(place.fair ? [{ term: 'Kirchweih', text: fairText(place.fair), statement: place.fair.statement }] : []),
        ...(place.holder
            ? [
                  {
                      term: 'Dort saß',
                      text: `${place.holder.name}, ${place.holder.when}`,
                      statement: place.holder.statement,
                  },
              ]
            : []),
    ];
    return (
        <>
            <OriginNote
                entry={place}
                statements={[place.existence, place.position]}
            />
            <dl>
                <LordFact
                    directory={directory}
                    lords={lords}
                    place={place}
                />
                <ResidentsFact
                    directory={directory}
                    place={place}
                    places={places}
                />
                {facts.map(({ term, text, statement }) => (
                    <div key={term}>
                        <dt>{term}</dt>
                        <dd>
                            {text}
                            <Certainty
                                sources={sources}
                                statement={statement}
                            />
                        </dd>
                    </div>
                ))}
                <PeopleHere
                    directory={directory}
                    place={place.id}
                />
                {place.mentions.map(mention => (
                    <MentionFact
                        key={`${mention.title}${mention.source}`}
                        mention={mention}
                        sources={sources}
                        term={`Nennung ${mention.title}`}
                    />
                ))}
                {trade.flatMap(({ id, name, mentions }) =>
                    mentions.map(mention => (
                        <MentionFact
                            key={`${id}${mention.title}${mention.source}`}
                            mention={mention}
                            sources={sources}
                            term={`Handel ${mention.title}: ${name}`}
                        />
                    ))
                )}
            </dl>
        </>
    );
}
