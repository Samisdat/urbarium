import { styled } from '@linaria/react';

import { Certainty, SourceLink } from './Certainty.tsx';
import { Motif } from './Embroidery.tsx';
import { people, shieldOf } from './motifs.ts';
import { OriginNote } from './OriginNote.tsx';
import { spaceOf, timeOf } from './precision.ts';

import type { Lord, Mention, Place, Right, Source, Trade } from '@urbarium/data';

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
    sources: Record<string, Source>;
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
    burg: 'Burg',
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

function LordFact({ place, lords, sources }: Omit<PlaceInfoProps, 'places' | 'trade'>) {
    const lord = place.lord && lords[place.lord.name];
    return (
        <>
            <dt>{lordTerm(place.kind)}</dt>
            <LordName>
                <svg
                    aria-hidden="true"
                    height="38"
                    viewBox="-17 -19 34 42"
                    width="31"
                >
                    <Motif markup={shieldOf(place, lords)} />
                </svg>
                {place.lord && lord ? `${lord.name}, genannt ${place.lord.when}` : 'noch unbekannt'}
            </LordName>
            {place.lord && (
                <dd>
                    <Certainty
                        sources={sources}
                        statement={place.lord.statement}
                    />
                </dd>
            )}
        </>
    );
}

function ResidentsFact({ place, places, sources }: Omit<PlaceInfoProps, 'lords' | 'trade'>) {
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
                            sources={sources}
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

function MentionFact({ term, mention, sources }: { term: string; mention: Mention } & Pick<PlaceInfoProps, 'sources'>) {
    const { source, statement, page, link, verified, resolution, ...time } = mention;
    return (
        <div>
            <dt>{term}</dt>
            <dd>
                {statement}
                <small>
                    Genau {timeOf(time)}
                    {resolution && `, ${spaceOf(resolution)}`}. {sources[source]?.title},{' '}
                    {link === undefined ? page : <SourceLink href={link}>{page}</SourceLink>}.{' '}
                    {verified ? 'Geprüft.' : 'Noch nicht geprüft.'}
                </small>
            </dd>
        </div>
    );
}

export function PlaceInfo({ place, places, lords, sources, trade }: PlaceInfoProps) {
    const facts = [
        { term: 'Um 1300 schon da', text: kindText(place), statement: place.existence },
        ...place.rights.map(({ kind, when, statement }) => ({
            term: 'Recht',
            text: `${RIGHTS[kind]}, genannt ${when}`,
            statement,
        })),
        { term: 'Lage', text: positionText(place), statement: place.position },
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
                    lords={lords}
                    place={place}
                    sources={sources}
                />
                <ResidentsFact
                    place={place}
                    places={places}
                    sources={sources}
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
