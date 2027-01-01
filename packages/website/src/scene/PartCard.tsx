import { BoardOf } from '../economy/Board.tsx';
import { InfoCard } from '../map/InfoCard.tsx';
import { LinkButton, SourceList, Up } from './cardParts.tsx';
import { farmlandOf } from './farmland.ts';
import { allStrips, idOf, middleOfStrip } from './field.ts';
import { nameOf } from './labels.ts';
import { List } from './List.ts';
import { PeopleList } from './PeopleList.tsx';
import { fullName, isHead } from './residents.ts';
import { contentsOf, idOfThing } from './things.ts';

import type { CardWorld } from './cardParts.tsx';
import type { Part, Rank, Trade } from '@urbarium/scene';

const RANKS: Record<Rank, string> = {
    koetter: 'Ein Kötter: kleines Haus, Garten und wenig Acker.',
    bauer: 'Ein Bauer mit eigenem Hof und Vieh.',
    'grosser-bauer': 'Ein großer Bauer mit mehr Land, Vieh und Gebäuden als die anderen.',
    fronhof: 'Der Hof des Grundherrn, der größte im Dorf.',
};
const WORKPLACES: Record<Trade, string | undefined> = {
    schmied: 'schmiede',
    mueller: 'muehle',
    kalkbrenner: 'kalkofen',
    hirte: undefined,
};
const CHAIN = [
    { key: 'occurrence', title: 'Gab es das hier?' },
    { key: 'density', title: 'Wie viele?' },
    { key: 'placement', title: 'Warum gerade hier?' },
    { key: 'appearance', title: 'Warum sieht es so aus?' },
] as const;

function Fields({ part, world: { scene, onOpen, onGo } }: { part: Part; world: CardWorld }) {
    const first = allStrips(scene).find(({ furlong, index }) => furlong.owners?.[index] === part.id);
    if (first === undefined) return null;
    return (
        <p>
            <LinkButton
                onClick={() => {
                    onOpen({ kind: 'field', id: idOf(first) });
                    onGo(middleOfStrip(first));
                }}
                type="button"
            >
                Seine Felder zeigen
            </LinkButton>
        </p>
    );
}

/** A herd belongs to nobody alone, so one step up are all farms. */
function Owners({ part, world: { scene, onOpen } }: { part: Part; world: CardWorld }) {
    if (part.kind !== 'herde') return null;
    return (
        <>
            <h3>Wem gehören die Tiere?</h3>
            <p>Mehreren Höfen, die sie zusammen hüten lassen. Welches Tier zu welchem Hof gehört, ist offen.</p>
            <List>
                {scene.parts
                    .filter(({ kind }) => kind === 'hof')
                    .map(({ id, name }) => (
                        <li key={id}>
                            <button
                                onClick={() => onOpen({ kind: 'part', id })}
                                type="button"
                            >
                                {name}
                            </button>
                        </li>
                    ))}
            </List>
        </>
    );
}

/** Invented, so they go when somebody only wants to see what is attested. */
function People({ part, world: { scene, attestedOnly, onOpen } }: { part: Part; world: CardWorld }) {
    const house = scene.households.find(({ id }) => id === part.id);
    if (house === undefined) return null;
    return (
        <>
            <h3>Wer wohnte hier?</h3>
            {attestedOnly ? (
                <p>Kein Name ist belegt. Die erfundenen Bewohner sind ausgeblendet.</p>
            ) : (
                <>
                    <p>Diese Menschen sind erfunden.</p>
                    <PeopleList
                        house={house}
                        onOpen={onOpen}
                        year={scene.year}
                    />
                </>
            )}
        </>
    );
}

/** Who works at the smithy, the mill or the lime kiln. */
function Worker({ part, world: { scene, attestedOnly, onOpen } }: { part: Part; world: CardWorld }) {
    const house = scene.households.find(({ trade }) => trade !== undefined && WORKPLACES[trade] === part.id);
    const person = house?.residents.find(isHead);
    if (house === undefined || person === undefined || attestedOnly) return null;
    return (
        <Up
            onOpen={onOpen}
            title="Hier arbeitet"
            to={{ kind: 'resident', id: person.id }}
            toName={`${fullName({ person, house })}, erfunden`}
        />
    );
}

function Chain({ part, world: { projections, sources } }: { part: Part; world: CardWorld }) {
    const projection = projections.find(({ id }) => id === part.projection);
    if (projection === undefined) return null;
    return (
        <dl>
            {CHAIN.map(({ key, title }) => (
                <div key={key}>
                    <dt>{title}</dt>
                    <dd>
                        {projection[key].reason}
                        <SourceList
                            ids={projection[key].sources}
                            sources={sources}
                        />
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/** A farm, the church, a workshop or a herd, with everything that belongs to it. */
export function PartCard({ part, world }: { part: Part; world: CardWorld }) {
    const { scene, village, supplies, onOpen, onClose } = world;
    const { place, rank } = part;
    const host = scene.parts.find(({ id }) => id === part.host);
    const lines = [farmlandOf(scene.furlongs)[part.id], ...(supplies[part.id] ?? [])].filter(
        line => line !== undefined
    );
    return (
        <InfoCard
            name={nameOf(part)}
            onClose={onClose}
        >
            <Up
                onOpen={onOpen}
                title="Gehört zum Dorf"
                to={{ kind: 'village', id: village.id }}
                toName={village.name}
            />
            {rank !== undefined && <p>{RANKS[rank]}</p>}
            {host !== undefined && (
                <Up
                    onOpen={world.onOpen}
                    title="Steht auf"
                    to={{ kind: 'part', id: host.id }}
                    toName={host.name}
                />
            )}
            <BoardOf id={part.id} />
            <p>{part.reason}</p>
            {lines.map(line => (
                <p key={line}>{line}</p>
            ))}
            <Fields {...{ part, world }} />
            {place !== undefined && (
                <p>
                    <LinkButton
                        onClick={() => onOpen({ kind: 'place', id: place })}
                        type="button"
                    >
                        Was die Quellen dazu sagen
                    </LinkButton>
                </p>
            )}
            <Worker {...{ part, world }} />
            <People {...{ part, world }} />
            <Owners {...{ part, world }} />
            <Chain {...{ part, world }} />
            <h3>Was hier steht</h3>
            <List>
                {contentsOf(part).map(({ thing, label }) => (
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
