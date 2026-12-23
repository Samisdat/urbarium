import { styled } from '@linaria/react';

import { Motif } from './Embroidery.tsx';
import { people, shieldOf } from './motifs.ts';

import type { Lord, Place, Right } from '@urbarium/data';

const LordName = styled.dd`
    display: flex;
    align-items: center;
    gap: 0.6rem;

    svg {
        flex: none;
    }
`;

const when = ({ year, approximate }: { year: number; approximate: boolean }) => `${approximate ? 'um ' : ''}${year}`;

interface PlaceInfoProps {
    place: Place;
    places: readonly Place[];
    lords: Record<string, Lord>;
    sources: Record<string, string>;
}

const PageLink = styled.a`
    color: var(--ink-lapis);

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

const Page = ({ mention: { page, link } }: { mention: Place['mentions'][number] }) =>
    link === undefined ? page : <PageLink href={link}>{page}</PageLink>;

const KINDS: Record<Place['kind'], string> = {
    dorf: 'Dorf',
    weiler: 'Weiler',
    hof: 'Hof',
    kirche: 'Pfarrkirche',
    kloster: 'Kloster oder Stift',
    burg: 'Burg',
    muehle: 'Mühle',
};
const RIGHTS: Record<Right['kind'], string> = { stadt: 'Stadt', oberhof: 'Oberhof' };

const kindOf = ({ kind, rights }: Place) =>
    [KINDS[kind], ...rights.map(right => `als ${RIGHTS[right.kind]} genannt ${when(right)}`)].join(', ');

function residentsOf(place: Place, places: readonly Place[]): string | undefined {
    if (place.residents !== undefined) return `${people(place.residents)}, geschätzt`;
    const elsewhere = places.find(({ id }) => id === place.residentsAt);
    return elsewhere && `Hier wohnte niemand. Der Pfarrer zählt zu ${elsewhere.name}.`;
}

export function PlaceInfo({ place, places, lords, sources }: PlaceInfoProps) {
    const lord = place.lord && lords[place.lord.name];
    const residents = residentsOf(place, places);
    const unverified = !place.positionVerified || place.mentions.some(({ verified }) => !verified);
    return (
        <>
            <p>{kindOf(place)}</p>
            <dl>
                <dt>Grundherr</dt>
                <LordName>
                    <svg
                        aria-hidden="true"
                        height="38"
                        viewBox="-17 -19 34 42"
                        width="31"
                    >
                        <Motif markup={shieldOf(place, lords)} />
                    </svg>
                    {place.lord && lord ? `${lord.name}, genannt ${when(place.lord)}` : 'noch unbekannt'}
                </LordName>
                {place.holder && (
                    <>
                        <dt>Dort saß</dt>
                        <dd>
                            {place.holder.name}, {when(place.holder)}
                        </dd>
                    </>
                )}
                {residents !== undefined && (
                    <>
                        <dt>Einwohner</dt>
                        <dd>{residents}</dd>
                    </>
                )}
                {place.mentions.map(mention => (
                    <div key={`${mention.year}${mention.source}`}>
                        <dt>{when(mention)}</dt>
                        <dd>
                            {mention.statement}
                            <small>
                                {sources[mention.source]}, <Page mention={mention} />.{' '}
                                {mention.verified ? 'Geprüft.' : 'Noch nicht geprüft.'}
                            </small>
                        </dd>
                    </div>
                ))}
            </dl>
            <p>
                Existenz: {place.existence}. Lage: {place.position}.
                {!place.positionVerified && ' Auch die Lage ist noch nicht geprüft.'}
                {unverified && ' Ungeprüftes zählt höchstens als vermutet.'}
            </p>
        </>
    );
}
