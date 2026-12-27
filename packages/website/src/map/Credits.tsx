import { SourceLink } from './Certainty.tsx';

import type { Source } from '@urbarium/data';

const LICENCE = 'https://www.govdata.de/dl-de/by-2-0';

/** Names the providers whose licence asks for it, with links to the data and the licence (ADR 0011). */
export function Credits({ sources }: { sources: readonly Source[] }) {
    return sources
        .filter(({ credit }) => credit !== undefined)
        .map(({ title, link, credit }) => (
            <p key={link}>
                <small>
                    <SourceLink href={link}>{title}</SourceLink>: {credit},{' '}
                    <SourceLink href={LICENCE}>Datenlizenz Deutschland – Namensnennung – Version 2.0</SourceLink>
                </small>
            </p>
        ));
}
