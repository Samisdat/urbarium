import { Fragment } from 'react';

import { InfoCard } from '../map/InfoCard.tsx';
import { LinkButton, SourceList, Up } from './cardParts.tsx';
import { nameOf } from './labels.ts';
import { List } from './List.ts';
import { fullName, residentOf, standingOf, tiesOf } from './residents.ts';
import { lifeOf } from './story.ts';
import { talesOf, traitsOf } from './tales.ts';

import type { CardWorld } from './cardParts.tsx';
import type { Neighbour, Tie } from './residents.ts';
import type { Told } from './tales.ts';

function Ties({ title, ties, neighbour, world: { scene, onOpen } }: TiesProps) {
    if (ties.length === 0) return null;
    return (
        <>
            <h3>{title}</h3>
            <List>
                {ties.map(({ role, other }) => (
                    <li key={`${role} ${other.person.id}`}>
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
interface TiesProps {
    title: string;
    ties: readonly Tie[];
    neighbour: Neighbour;
    world: CardWorld;
}

/** Priest and vicar stand in a source, though without a name. */
const isAttested = ({ person: { role } }: Neighbour) => role === 'pfarrer' || role === 'vikar';
const FAMILY = new Set(['mann', 'frau', 'kind', 'alt']);
const isNoble = ({ person: { role }, house: { estate } }: Neighbour) => estate === 'ritter' && FAMILY.has(role);

function Evidence({ neighbour, tales, world }: EvidenceProps) {
    const { sources, scene } = world;
    const traits = traitsOf(scene, neighbour.person).map(({ name }) => name);
    const invented = tales.filter(({ year }) => year === undefined);
    const topics = [...new Set(invented.map(({ topic }) => topic.title))];
    const inspired = [...new Set(invented.flatMap(tale => tale.sources))];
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
                        `Erschlossen. ${isNoble(neighbour) ? 'Die Familie ist belegt, diese Menschen sind es nicht.' : 'Solche Menschen muss es hier gegeben haben.'}`
                    )}
                </dd>
                <dt>Alter und Familie</dt>
                <dd>Erfunden, nach eigenen Annahmen zu Heirat, Geburten und Tod.</dd>
                <dt>Eigenschaften und Erlebnisse</dt>
                <dd>
                    Erfunden und ausgewürfelt, wie bei einer Figur im Rollenspiel. Eigenschaften: {traits.join(', ')}.
                    Themen: {topics.join(', ')}. Wie oft ein Thema vorkommt, ist geschätzt.
                    {inspired.length > 0 &&
                        ` Solche Dinge sind gefunden oder beschrieben, aber nicht in ${world.scene.name}:`}
                    <SourceList
                        ids={inspired}
                        sources={sources}
                    />
                </dd>
                {tales
                    .filter(({ year }) => year !== undefined)
                    .map(({ topic, year, sources: proofs }) => (
                        <Fragment key={topic.id}>
                            <dt>
                                {topic.title} ({year})
                            </dt>
                            <dd>
                                Das gab es wirklich. Dass dieser Mensch damit zu tun hatte, ist erfunden.
                                <SourceList
                                    ids={proofs}
                                    sources={sources}
                                />
                            </dd>
                        </Fragment>
                    ))}
            </dl>
        </>
    );
}
interface EvidenceProps {
    neighbour: Neighbour;
    tales: readonly Told[];
    world: CardWorld;
}

/** An invented life. The card says so before anything else (ADR 0039). */
export function ResidentCard({ neighbour, world }: { neighbour: Neighbour; world: CardWorld }) {
    const { scene, village, onOpen, onClose } = world;
    const { speaker } = village;
    const life = lifeOf(scene, neighbour);
    const tales = talesOf(scene, neighbour);
    const others = tales.flatMap(({ topic, other }) => {
        const found = other && residentOf(scene, other.id);
        return found === undefined ? [] : [{ role: topic.title, other: found }];
    });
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
            {speaker?.resident === neighbour.person.id && (
                <p>
                    {speaker.duty}{' '}
                    <LinkButton
                        onClick={() => onOpen({ kind: 'entry', id: speaker.entry })}
                        type="button"
                    >
                        Wer plant das Dorf?
                    </LinkButton>
                </p>
            )}
            <Ties
                {...{ neighbour, world }}
                ties={tiesOf(scene, neighbour)}
                title="Familie und Paten"
            />
            <Ties
                {...{ neighbour, world }}
                ties={others}
                title="Andere im Dorf"
            />
            <Evidence {...{ neighbour, tales, world }} />
        </InfoCard>
    );
}
