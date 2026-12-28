import { styled } from '@linaria/react';
import Image from 'next/image';

import { SourceLink } from '../map/Certainty.tsx';
import { parseBlocks, parseSpans } from './markdown.ts';

import type { Source } from '@urbarium/data';
import type { ReactNode } from 'react';

export const Page = styled.main`
    box-sizing: border-box;
    max-width: 40rem;
    margin: 0 auto;
    padding: 1.5rem 16px 3rem;
    background: var(--surface-card);
    min-height: 100vh;
`;

const Figure = styled.figure`
    margin: 1.5rem 0;

    & img {
        display: block;
        width: 100%;
        height: auto;
    }
`;

interface ArticleProps {
    title: string;
    /** What kind of post this is, shown above the title. */
    kind: string;
    body: string;
    sources: Record<string, Source>;
    children?: ReactNode;
}

/** A source id in backticks becomes a link to that source, so every claim leads to its evidence. */
function Inline({ text, sources }: { text: string; sources: Record<string, Source> }) {
    return parseSpans(text).map(({ kind, text: part }, index) => {
        const key = `${index}${part}`;
        if (kind === 'strong') return <strong key={key}>{part}</strong>;
        const source = kind === 'code' ? sources[part] : undefined;
        if (source !== undefined) {
            return (
                <SourceLink
                    href={source.link}
                    key={key}
                >
                    {source.title.replaceAll(/^„|“$/g, '')}
                </SourceLink>
            );
        }
        return kind === 'code' ? <code key={key}>{part}</code> : part;
    });
}

/** One post from data/methods or data/blog. */
export function Article({ title, kind, body, sources, children }: ArticleProps) {
    return (
        <Page>
            <p>
                <SourceLink href="/karte">Zur Karte</SourceLink> · <SourceLink href="/posts">Beiträge</SourceLink>
            </p>
            <p>{kind}</p>
            <h1>{title}</h1>
            {parseBlocks(body).map(block => {
                if (block.kind === 'image') {
                    return (
                        <Figure key={block.src}>
                            <Image
                                alt={block.alt}
                                // shortcut: a guess until the image is loaded, then its own ratio counts.
                                height={900}
                                src={block.src}
                                width={1200}
                            />
                            <figcaption>{block.caption}</figcaption>
                        </Figure>
                    );
                }
                const key = block.kind === 'list' ? block.items.join() : block.text;
                if (block.kind === 'heading') {
                    const Heading = block.level === 2 ? 'h2' : 'h3';
                    return (
                        <Heading key={key}>
                            <Inline
                                sources={sources}
                                text={block.text}
                            />
                        </Heading>
                    );
                }
                if (block.kind === 'paragraph') {
                    return (
                        <p key={key}>
                            <Inline
                                sources={sources}
                                text={block.text}
                            />
                        </p>
                    );
                }
                const List = block.ordered ? 'ol' : 'ul';
                return (
                    <List key={key}>
                        {block.items.map(item => (
                            <li key={item}>
                                <Inline
                                    sources={sources}
                                    text={item}
                                />
                            </li>
                        ))}
                    </List>
                );
            })}
            {children}
        </Page>
    );
}
