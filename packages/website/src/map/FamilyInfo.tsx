import { styled } from '@linaria/react';
import { drawArms } from '@urbarium/tiles/embroidery';

import { SourceLink } from './Certainty.tsx';
import { EntryLink } from './EntryLink.tsx';
import { yearsOf } from './kin.ts';
import { MentionFact } from './MentionFact.tsx';
import { Shield } from './Shield.tsx';

import type { Directory } from './directory.ts';
import type { Family, Lord, Place } from '@urbarium/data';

const Plain = styled.ul`
    margin: 0;
    padding: 0;
    list-style: none;
`;

const ArmsText = styled.dd`
    display: flex;
    align-items: center;
    gap: 0.6rem;
`;

function ArmsFact({ arms, sources }: Pick<Family, 'arms'> & Pick<Directory, 'sources'>) {
    if (arms === undefined) return null;
    const markup = drawArms(arms);
    return (
        <div>
            <dt>Wappen</dt>
            <ArmsText>
                {markup && (
                    <Shield
                        large
                        markup={markup}
                    />
                )}
                <span>
                    {arms.text}
                    <small>
                        {arms.sources.map(id => {
                            const { title = id, link } = sources[id] ?? {};
                            return <span key={id}>{link ? <SourceLink href={link}>{title}</SourceLink> : title} </span>;
                        })}
                    </small>
                </span>
            </ArmsText>
        </div>
    );
}

interface FamilyInfoProps {
    family: Family;
    directory: Directory;
    places: readonly Place[];
    lords: Record<string, Lord>;
}

export function FamilyInfo({ family, directory, places, lords }: FamilyInfoProps) {
    const { aliases, arms, branchOf, id, mentions } = family;
    const { people, families } = directory;
    const tied = [...new Set(mentions.flatMap(({ place }) => place ?? []))];
    const lists = [
        { term: 'Orte', kind: 'place' as const, ids: tied },
        {
            term: 'Grundherr von',
            kind: 'place' as const,
            ids: places.filter(({ lord }) => lord && lords[lord.name]?.family === id).map(place => place.id),
        },
        { term: 'Zweig von', kind: 'family' as const, ids: branchOf === undefined ? [] : [branchOf] },
        {
            term: 'Zweige',
            kind: 'family' as const,
            ids: families.filter(other => other.branchOf === id).map(other => other.id),
        },
    ];
    const members = people.filter(person => person.family?.id === id);
    return (
        <>
            {aliases.length > 0 && <p>Auch: {aliases.join(', ')}</p>}
            <dl>
                <ArmsFact
                    arms={arms}
                    sources={directory.sources}
                />
                {lists
                    .filter(({ ids }) => ids.length > 0)
                    .map(({ term, kind, ids }) => (
                        <div key={term}>
                            <dt>{term}</dt>
                            <dd>
                                <Plain>
                                    {ids.map(entry => (
                                        <li key={entry}>
                                            <EntryLink
                                                directory={directory}
                                                to={{ kind, id: entry }}
                                            />
                                        </li>
                                    ))}
                                </Plain>
                            </dd>
                        </div>
                    ))}
                <div>
                    <dt>Personen um 1300</dt>
                    <dd>
                        {members.length === 0 && 'Noch niemand mit Namen gefunden.'}
                        <Plain>
                            {members.map(person => (
                                <li key={person.id}>
                                    <EntryLink
                                        directory={directory}
                                        to={{ kind: 'person', id: person.id }}
                                    />
                                    , {yearsOf(person.mentions)}
                                </li>
                            ))}
                        </Plain>
                    </dd>
                </div>
                {mentions.map(mention => (
                    <MentionFact
                        key={`${mention.title}${mention.page}`}
                        mention={mention}
                        sources={directory.sources}
                        term={`Nennung ${mention.title}`}
                    />
                ))}
            </dl>
        </>
    );
}
