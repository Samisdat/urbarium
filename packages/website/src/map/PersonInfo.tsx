import { Certainty } from './Certainty.tsx';
import { EntryLink } from './EntryLink.tsx';
import { rankText, yearsOf } from './kin.ts';
import { Home, KinList } from './KinList.tsx';
import { MentionFact } from './MentionFact.tsx';

import type { Directory } from './directory.ts';
import type { Person, PersonMention } from '@urbarium/data';

/** Rank and office only hold for the year of the mention (ADR 0030). */
function roleOf({ rank, office, namedAs }: PersonMention): string {
    const parts = [rank && rankText(rank), office, namedAs && `in der Quelle „${namedAs}“`];
    const text = parts.filter(part => part !== undefined).join(', ');
    return text === '' ? '' : `${text}. `;
}

export function PersonInfo({ person, directory }: { person: Person; directory: Directory }) {
    const { aliases, family, home, kin, mentions } = person;
    return (
        <>
            <p>
                Genannt {yearsOf(mentions)}
                {aliases.length > 0 && `. Auch: ${aliases.join(', ')}`}
            </p>
            <dl>
                {family && (
                    <div>
                        <dt>Familie</dt>
                        <dd>
                            <EntryLink
                                directory={directory}
                                to={{ kind: 'family', id: family.id }}
                            />
                            <Certainty
                                sources={directory.sources}
                                statement={family.statement}
                            />
                        </dd>
                    </div>
                )}
                {home && (
                    <div>
                        <dt>Auf der Karte</dt>
                        <dd>
                            <Home
                                directory={directory}
                                person={person}
                            />
                            {home.relation === 'herkunft' && (
                                <small>Nur der Name verweist auf den Ort. Ein Wohnsitz ist nicht belegt.</small>
                            )}
                        </dd>
                    </div>
                )}
                {kin.length > 0 && (
                    <div>
                        <dt>Verwandtschaft</dt>
                        <dd>
                            <KinList
                                directory={directory}
                                person={person}
                            />
                        </dd>
                    </div>
                )}
                {mentions.map(mention => (
                    <MentionFact
                        key={`${mention.title}${mention.page}`}
                        mention={mention}
                        sources={directory.sources}
                        term={`Nennung ${mention.title}`}
                    >
                        {roleOf(mention)}
                    </MentionFact>
                ))}
            </dl>
        </>
    );
}
