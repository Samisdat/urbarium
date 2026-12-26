import { styled } from '@linaria/react';

import type { Directory } from './directory.ts';
import type { Selection } from './InfoCard.tsx';

const LinkButton = styled.button`
    min-height: 24px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-lapis);
    font: inherit;
    text-align: left;
    text-decoration: underline;
    cursor: pointer;

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

function nameOf({ kind, id }: Selection, { people, families, spots }: Directory): string | undefined {
    if (kind === 'person') return people.find(person => person.id === id)?.name;
    if (kind === 'family') return families.find(family => family.id === id)?.name;
    return spots[id]?.name;
}

/** Opens another card. A place beyond the edge of the map only gets its name. */
export function EntryLink({ to, directory }: { to: Selection; directory: Directory }) {
    const name = nameOf(to, directory) ?? to.id;
    if (to.kind === 'place' && !directory.shown.has(to.id)) return `${name} (noch nicht auf der Karte)`;
    return (
        <LinkButton
            onClick={() => directory.open(to)}
            type="button"
        >
            {name}
        </LinkButton>
    );
}
