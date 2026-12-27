import { Page } from '../../article/Article.tsx';
import { SourceLink } from '../../map/Certainty.tsx';
import { formatDate, KINDS, readPosts } from './data.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Beiträge · urbarium' };

/** Every post, the articles on how the map is made and the blog (ADR 0031, 0037). */
export default function Posts() {
    const { posts } = readPosts();
    return (
        <Page>
            <p>
                <SourceLink href="/karte">Zur Karte</SourceLink>
            </p>
            <h1>Beiträge</h1>
            <h2>{KINDS.vorgehen}</h2>
            <p>
                Wo Quellen fehlen, schätze ich. Diese Artikel erklären, wie, und welche Zahlen meine eigenen Annahmen
                sind.
            </p>
            <ul>
                {posts
                    .filter(({ kind }) => kind === 'vorgehen')
                    .map(({ id, title, summary }) => (
                        <li key={id}>
                            <SourceLink href={`/posts/${id}`}>{title}</SourceLink>. {summary}
                        </li>
                    ))}
            </ul>
            <h2>{KINDS.blog}</h2>
            <p>Was an der Karte gerade passiert, was ich dabei finde und was mich überrascht.</p>
            <ul>
                {posts
                    .flatMap(post => (post.kind === 'blog' ? [post] : []))
                    .map(({ id, title, summary, date }) => (
                        <li key={id}>
                            <SourceLink href={`/posts/${id}`}>{title}</SourceLink> ({formatDate(date)}). {summary}
                        </li>
                    ))}
            </ul>
        </Page>
    );
}
