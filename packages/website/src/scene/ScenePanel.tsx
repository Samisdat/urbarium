import { SourceLink } from '../map/Certainty.tsx';
import { Credits } from '../map/Credits.tsx';
import { farmlandOf } from './farmland.ts';
import { Fields } from './Fields.tsx';
import { middleOf, placesOf } from './labels.ts';
import { List } from './List.ts';
import { Projected } from './Projected.tsx';

import type { Selection } from '../map/InfoCard.tsx';
import type { MapTarget } from '../map/MapView.tsx';
import type { ViewId } from './views.ts';
import type { Projection, Source } from '@urbarium/data';
import type { Origin, Part, Scene } from '@urbarium/scene';

/** Somebody a source names, with the place it connects them to. */
export interface Witness {
    name: string;
    /** Name of the place in the plan. */
    place: string;
    when: string;
    source: string;
    page: string;
    link: string;
}

const TEXT: Record<Exclude<ViewId, 'karte'>, { title: string; text: string }> = {
    luftbild: {
        title: 'Luftbild',
        text: 'So kann es von oben ausgesehen haben: gerechnet, kein Foto. Häuser, Zäune, Felder und Bäume sind erfunden, wo keine Quelle etwas sagt. Was belegt ist, zeigt der Plan.',
    },
    schraeg: {
        title: 'Schrägsicht',
        text: 'Dieselbe Szene räumlich. Das Gelände ist doppelt so hoch gezeichnet, damit man die Hänge erkennt. Die dünnen dunklen Linien sind Höhenlinien, alle 5 m eine. Was belegt ist, zeigt der Plan.',
    },
    plan: {
        title: 'Plan',
        text: 'Der Plan legt offen, was wir wissen. An jeder Linie siehst du, ob etwas belegt, erschlossen oder frei ergänzt ist.',
    },
};

const ORIGINS: Record<Origin, string> = { belegt: 'belegt', erschlossen: 'erschlossen', ergaenzt: 'ergänzt' };
const ORDER: readonly Origin[] = ['belegt', 'erschlossen', 'ergaenzt'];

/** Says in words what the lines of the plan say, for everybody who cannot see them (ADR 0013). */
function originsOf({ things }: Part): string {
    return ORDER.flatMap(origin => {
        const kinds = new Set(
            things.filter(thing => thing.origin === origin && thing.reason !== undefined).map(({ id }) => id)
        );
        const count = things.filter(thing => thing.origin === origin).length;
        if (count === 0) return [];
        const names = origin === 'ergaenzt' || kinds.size === 0 ? '' : ` (${[...kinds].map(readable).join(', ')})`;
        return [`${count} ${ORIGINS[origin]}${names}`];
    }).join(', ');
}

const readable = (id: string) =>
    id
        .split('-')
        .map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
        .join(' ')
        .replaceAll('sued', 'süd');

interface ScenePanelProps {
    view: Exclude<ViewId, 'karte'>;
    scene: Scene | undefined;
    hasFailed: boolean;
    witnesses: readonly Witness[];
    projections: readonly Projection[];
    supplies: Record<string, readonly string[]>;
    sources: Record<string, Source>;
    onGo: (target: MapTarget) => void;
    onSelect: (selection: Selection) => void;
}

export function ScenePanel({
    view,
    scene,
    hasFailed,
    witnesses,
    projections,
    supplies,
    sources,
    onGo,
    onSelect,
}: ScenePanelProps) {
    const { title, text } = TEXT[view];
    if (scene === undefined) {
        return <output>{hasFailed ? 'Die Szene lässt sich gerade nicht laden.' : 'Die Szene wird geladen.'}</output>;
    }
    const places = placesOf(scene).filter(({ projection }) => projection === undefined);
    const farmland = farmlandOf(scene.furlongs);
    return (
        <>
            <h2>{title}</h2>
            <p>{text}</p>
            <p>
                {scene.name}, {scene.day} {scene.year}. Das Dorf ist bisher das einzige mit einer eigenen Szene.
            </p>
            <p>
                Die Höfe im Dorf teilen sich drei Felder. Jeder hat eigene Streifen darin, alle halten sich an denselben
                Plan. Weide und Wald nutzen sie gemeinsam.
            </p>
            <h2>Was hier steht</h2>
            <List>
                {places.map(part => (
                    <li key={part.id}>
                        <button
                            onClick={() => {
                                const [east, north] = middleOf(part);
                                onGo({ east, north });
                            }}
                            type="button"
                        >
                            {part.name}
                        </button>
                        <small>{part.reason}</small>
                        {farmland[part.id] !== undefined && <small>{farmland[part.id]}</small>}
                        {supplies[part.id]?.map(line => (
                            <small key={line}>{line}</small>
                        ))}
                        {view === 'plan' && <small>Dinge: {originsOf(part)}</small>}
                    </li>
                ))}
            </List>
            <Fields
                onGo={onGo}
                onSelect={onSelect}
                scene={scene}
            />
            <Projected
                onGo={onGo}
                projections={projections}
                scene={scene}
                sources={sources}
            />
            {view === 'plan' && (
                <>
                    <h2>Belegte Personen</h2>
                    <p>
                        <small>
                            Eine Quelle verbindet sie mit einem Ort im Plan. Das heißt nicht, dass sie dort wohnten.
                        </small>
                    </p>
                    <List>
                        {witnesses.map(({ name, place, when, source, page, link }) => (
                            <li key={`${place}-${when}-${name}`}>
                                {name}, {when}
                                <small>
                                    {place}. <SourceLink href={link}>{source}</SourceLink>, {page}
                                </small>
                            </li>
                        ))}
                    </List>
                </>
            )}
            <p>
                <small>
                    Bäche und Wege im Dorf sind auf TopPlusOpen des Bundesamts für Kartographie und Geodäsie abgelesen,
                    weiter außen auf der Uraufnahme von 1846. Gelände: Geobasis NRW.
                </small>
            </p>
            <Credits sources={Object.values(sources)} />
        </>
    );
}
