import { InfoCard } from '../map/InfoCard.tsx';
import { SourceList, Up } from './cardParts.tsx';
import { nameOf } from './labels.ts';
import { List } from './List.ts';
import { fullName, standingOf, tiesOf } from './residents.ts';
import { storyOf } from './story.ts';

import type { CardWorld } from './cardParts.tsx';
import type { Neighbour } from './residents.ts';
import type { Custom } from '@urbarium/scene';

function Family({ neighbour, world: { scene, onOpen } }: { neighbour: Neighbour; world: CardWorld }) {
    const ties = tiesOf(scene, neighbour);
    if (ties.length === 0) return null;
    return (
        <>
            <h3>Familie und Paten</h3>
            <List>
                {ties.map(({ role, other }) => (
                    <li key={other.person.id}>
                        <button
                            onClick={() => onOpen({ kind: 'resident', id: other.person.id })}
                            type="button"
                        >
                            {fullName(other)}
                        </button>
                        <small>
                            {role}
                            {other.house.id !== neighbour.house.id &&
                                `, ${scene.parts.find(({ id }) => id === other.house.id)?.name ?? ''}`}
                        </small>
                    </li>
                ))}
            </List>
        </>
    );
}

/** Priest and vicar stand in a source, though without a name. */
const isAttested = ({ person: { role } }: Neighbour) => role === 'pfarrer' || role === 'vikar';

function Evidence({ neighbour, custom, joy, world }: EvidenceProps) {
    const { sources } = world;
    return (
        <>
            <h3>Woher kommt das?</h3>
            <dl>
                <dt>Name</dt>
                <dd>
                    Erfunden. Gezogen nach der Häufigkeit in den Zinslisten von Gerresheim.
                    <SourceList
                        ids={['harless-1868-heberegister']}
                        sources={sources}
                    />
                </dd>
                <dt>{standingOf(neighbour)}</dt>
                <dd>
                    {isAttested(neighbour) ? (
                        <>
                            Belegt ist nur das Amt: Eine Quelle nennt um 1300 Pfarrer und Vikar ohne Namen.
                            <SourceList
                                ids={['binterim-mooren-1828']}
                                sources={sources}
                            />
                        </>
                    ) : (
                        'Erschlossen. Solche Menschen muss es hier gegeben haben.'
                    )}
                </dd>
                <dt>Alter, Familie und Gefühle</dt>
                <dd>Erfunden, nach eigenen Annahmen zu Heirat, Geburten und Tod.</dd>
                <dt>Kirchweih</dt>
                <dd>Angenommen: Ende Mai ist der Tag des heiligen Maximin, dem die Kirche geweiht ist.</dd>
                {custom !== undefined && (
                    <>
                        <dt>Lieblingsding</dt>
                        <dd>
                            Erfunden.{' '}
                            {custom.sources.length === 0
                                ? 'Dass es so etwas hier gab, ist angenommen.'
                                : 'Solche Dinge sind gefunden oder beschrieben, aber nicht in Düssel:'}
                            <SourceList
                                ids={custom.sources}
                                sources={sources}
                            />
                        </dd>
                    </>
                )}
                {joy !== undefined && joy.sources.length > 0 && (
                    <>
                        <dt>Was Freude macht</dt>
                        <dd>
                            Erfunden, angeregt von:
                            <SourceList
                                ids={joy.sources}
                                sources={sources}
                            />
                        </dd>
                    </>
                )}
            </dl>
        </>
    );
}
interface EvidenceProps {
    neighbour: Neighbour;
    custom: Custom | undefined;
    joy: Custom | undefined;
    world: CardWorld;
}

/** An invented life. The card says so before anything else (ADR 0039). */
export function ResidentCard({ neighbour, world }: { neighbour: Neighbour; world: CardWorld }) {
    const { scene, onOpen, onClose } = world;
    const { life, treasure, joy } = storyOf(scene, neighbour);
    const home = scene.parts.find(({ id }) => id === neighbour.house.id);
    return (
        <InfoCard
            name={fullName(neighbour)}
            onClose={onClose}
        >
            <p>
                <strong>Erfunden.</strong> So könnte 1303 jemand hier gelebt haben. Keine Quelle nennt diesen Menschen.
            </p>
            {home !== undefined && (
                <Up
                    onOpen={onOpen}
                    title="Wohnt hier"
                    to={{ kind: 'part', id: home.id }}
                    toName={nameOf(home)}
                />
            )}
            {life.map(text => (
                <p key={text}>{text}</p>
            ))}
            <Family {...{ neighbour, world }} />
            <Evidence {...{ neighbour, custom: treasure, joy, world }} />
        </InfoCard>
    );
}
