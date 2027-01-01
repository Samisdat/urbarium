import { InfoCard } from '../map/InfoCard.tsx';
import { LinkButton, SourceList } from './cardParts.tsx';
import { middleOf, nameOf, placesOf } from './labels.ts';
import { List } from './List.ts';
import { contentsOf, idOfThing } from './things.ts';

import type { CardWorld } from './cardParts.tsx';

const HOMES = new Set(['hof', 'pfarrhof']);
/** Barriers around the corn say nothing on their own. */
const WAYS = new Set(['fluss', 'bach', 'muehlgraben', 'weg', 'furt', 'bruecke', 'wehr']);

/** The village as a whole: who lived here, who had a say, and what it consists of. */
export function VillageCard({ world }: { world: CardWorld }) {
    const { scene, village, sources, supplies, onOpen, onGo, onClose } = world;
    const parts = placesOf(scene);
    const homes = parts.filter(({ kind }) => HOMES.has(kind)).length;
    const ways = scene.parts
        .filter(({ kind }) => kind === 'umgebung')
        .flatMap(part => contentsOf(part).map(entry => ({ part, ...entry })))
        .filter(({ thing }) => WAYS.has(thing.kind) && thing.name !== undefined);
    return (
        <InfoCard
            name={village.name}
            onClose={onClose}
        >
            <p>
                Im Dorf leben 1303 in unserer Rechnung rund {village.people} Menschen. {homes} Höfe sind gezeichnet
                {scene.outlying !== undefined && `, ${scene.outlying}`}. Belegt ist diese Zahl nicht.
            </p>
            {!world.attestedOnly && <p>Tippe auf einen Hof, dann siehst du, wer dort wohnt. Alle sind erfunden.</p>}
            {(supplies[scene.id] ?? []).map(line => (
                <p key={line}>{line}</p>
            ))}
            <h3>Wer hatte hier etwas zu sagen?</h3>
            <dl>
                {village.powers.map(({ role, name, reason, sources: ids, opens }) => (
                    <div key={role}>
                        <dt>{role}</dt>
                        <dd>
                            {opens === undefined ? (
                                <strong>{name}</strong>
                            ) : (
                                <LinkButton
                                    onClick={() => onOpen(opens)}
                                    type="button"
                                >
                                    {name}
                                </LinkButton>
                            )}
                            <br />
                            {reason}
                            <SourceList {...{ ids, sources }} />
                        </dd>
                    </div>
                ))}
            </dl>
            <h3>Höfe, Kirche und Werkstätten</h3>
            <List>
                {parts.map(part => (
                    <li key={part.id}>
                        <button
                            onClick={() => {
                                const [east, north] = middleOf(part);
                                onOpen({ kind: 'part', id: part.id });
                                onGo({ east, north });
                            }}
                            type="button"
                        >
                            {nameOf(part)}
                        </button>
                    </li>
                ))}
            </List>
            <h3>Wege und Wasser</h3>
            <List>
                {ways.map(({ part, thing, label }) => (
                    <li key={thing.id}>
                        <button
                            onClick={() => onOpen({ kind: 'thing', id: idOfThing({ part, thing }) })}
                            type="button"
                        >
                            {label}
                        </button>
                    </li>
                ))}
            </List>
        </InfoCard>
    );
}
