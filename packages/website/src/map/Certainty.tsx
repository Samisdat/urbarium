import { styled } from '@linaria/react';

import type { Source, Statement } from '@urbarium/data';

export const SourceLink = styled.a`
    color: var(--ink-lapis);

    &:focus-visible {
        outline: 3px solid var(--ink-lapis);
        outline-offset: 2px;
    }
`;

interface CertaintyProps {
    statement: Statement;
    sources: Record<string, Source>;
}

/** The number and its sign stay on one line. */
const percent = (value: number) => `${value}\u00A0%`;

const percentOf = ({ probability, whenChecked }: Statement) =>
    probability === whenChecked
        ? percent(probability)
        : `${percent(probability)}, ungeprüft. Geprüft wären es ${percent(whenChecked)}`;

/** How likely a statement is, why, and where it comes from (ADR 0019). */
export function Certainty({ statement, sources }: CertaintyProps) {
    const { references, reason, method } = statement;
    return (
        <small>
            Wahrscheinlichkeit {percentOf(statement)}. {reason}
            {references.length > 0 && (references.length === 1 ? ' Quelle: ' : ' Quellen: ')}
            {references.map(({ source, mention, link }, index) => {
                const { title, link: home } = sources[source] ?? { title: source, link: undefined };
                const href = link ?? home;
                const text = mention === undefined ? title : `Nennung ${mention}`;
                return (
                    <span key={`${source}${mention}`}>
                        {index > 0 && ', '}
                        {href === undefined ? text : <SourceLink href={href}>{text}</SourceLink>}
                    </span>
                );
            })}
            {method !== undefined && (
                <>
                    {' '}
                    <SourceLink href={`/vorgehen/${method}`}>So gehe ich vor</SourceLink>
                </>
            )}
        </small>
    );
}
