import { useState } from 'react';

import { EntryList } from './EntryList.tsx';
import { yearsOf } from './kin.ts';
import { verdictOf } from './origins.ts';
import { matches } from './search.ts';
import { SearchField } from './SearchField.tsx';

import type { Sites } from '../scene/views.ts';
import type { Directory } from './directory.ts';
import type { Selection } from './InfoCard.tsx';
import type { Line, Person, Place } from '@urbarium/data';
import type { ReactNode } from 'react';

/** What the list says about somebody. */
interface Found {
    id: string;
    name: string;
    note: string;
}
/** Somebody invented, and the village where they live. */
export interface FoundResident extends Found {
    site: string;
}

interface EntriesProps {
    places: readonly Place[];
    lines: readonly Line[];
    residents: readonly FoundResident[];
    sites: Sites;
    directory: Directory;
    /** Stands between the search and the lists and gives way to the hits. */
    children: ReactNode;
}

const spellings = ({ name, aliases, mentions }: Person) => [
    name,
    ...aliases,
    ...mentions.flatMap(({ namedAs }) => namedAs ?? []),
];

/** Everything one can open, to search and to browse, for keyboard and screen reader (ADR 0013). */
export function Entries({ places, lines, residents, sites, directory, children }: EntriesProps) {
    const [query, setQuery] = useState('');
    const groups: { title: string; kind: Selection['kind']; entries: Entry[] }[] = [
        {
            title: 'Orte',
            kind: 'place',
            entries: places.map(place => ({ ...place, note: verdictOf(place), names: [place.name] })),
        },
        {
            title: 'Personen',
            kind: 'person',
            entries: directory.people.map(person => ({
                ...person,
                note: yearsOf(person.mentions),
                names: spellings(person),
            })),
        },
        {
            title: 'Familien',
            kind: 'family',
            entries: directory.families.map(family => ({
                ...family,
                note: '',
                names: [family.name, ...family.aliases],
            })),
        },
        ...sites.map(site => ({
            title: `Bewohner von ${site.name}, erfunden`,
            kind: 'resident' as const,
            entries: residents
                .filter(resident => resident.site === site.id)
                .map(resident => ({ ...resident, names: [resident.name] })),
        })),
        {
            title: 'Gewässer und Straßen',
            kind: 'line',
            entries: lines.map(line => ({ ...line, note: verdictOf(line), names: [line.name] })),
        },
    ];
    const found = groups
        .map(group => ({ ...group, entries: group.entries.filter(({ names }) => matches(query, names)) }))
        .filter(({ entries }) => entries.length > 0);
    const searching = query.trim() !== '';
    return (
        <>
            <SearchField
                hits={searching ? found.reduce((sum, { entries }) => sum + entries.length, 0) : undefined}
                onChange={setQuery}
                query={query}
            />
            {!searching && children}
            {found.map(({ title, kind, entries }) => (
                <section key={title}>
                    <h2>{title}</h2>
                    <EntryList
                        entries={entries}
                        onSelect={id => directory.open({ kind, id })}
                    />
                </section>
            ))}
        </>
    );
}

interface Entry extends Found {
    names: string[];
}
