import { Page } from '../../article/Article.tsx';
import { SourceLink } from '../../map/Certainty.tsx';
import { readMethods } from './data.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'So gehe ich vor · urbarium' };

/** Every article on how the map is made (ADR 0031). */
export default function Methods() {
    const { methods } = readMethods();
    return (
        <Page>
            <p>
                <SourceLink href="/">Zur Karte</SourceLink>
            </p>
            <h1>So gehe ich vor</h1>
            <p>
                Wo Quellen fehlen, schätze ich. Diese Artikel erklären, wie, und welche Zahlen meine eigenen Annahmen
                sind.
            </p>
            <ul>
                {methods.map(({ id, title, summary }) => (
                    <li key={id}>
                        <SourceLink href={`/vorgehen/${id}`}>{title}</SourceLink>. {summary}
                    </li>
                ))}
            </ul>
        </Page>
    );
}
