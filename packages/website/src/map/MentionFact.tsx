import { SourceLink } from './Certainty.tsx';
import { spaceOf, timeOf } from './precision.ts';

import type { Mention, Source } from '@urbarium/data';
import type { ReactNode } from 'react';

interface MentionFactProps {
    term: string;
    mention: Mention;
    sources: Record<string, Source>;
    /** What the mention says besides its text. */
    children?: ReactNode;
}

/** What one source says, how exact that is, and where to read it. */
export function MentionFact({ term, mention, sources, children }: MentionFactProps) {
    const { source, statement, quote, page, link, verified, resolution, ...time } = mention;
    return (
        <div>
            <dt>{term}</dt>
            <dd>
                {children}
                {statement}
                {quote !== undefined && (
                    <>
                        {' '}
                        <q>{quote}</q>
                    </>
                )}
                <small>
                    Genau {timeOf(time)}
                    {resolution && `, ${spaceOf(resolution)}`}. {sources[source]?.title},{' '}
                    {link === undefined ? page : <SourceLink href={link}>{page}</SourceLink>}.{' '}
                    {verified ? 'Geprüft.' : 'Noch nicht geprüft.'}
                </small>
            </dd>
        </div>
    );
}
