import { Article } from '../../../article/Article.tsx';
import { SourceLink } from '../../../map/Certainty.tsx';
import { Credits } from '../../../map/Credits.tsx';
import { formatDate, KINDS, readPosts } from '../data.ts';

import type { Metadata } from 'next';

interface PostProps {
    params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => readPosts().posts.map(({ id }) => ({ id }));

function postOf(id: string) {
    const { posts, sources } = readPosts();
    const post = posts.find(other => other.id === id);
    if (post === undefined) throw new Error(`Beitrag „${id}“ gibt es nicht`);
    return { post, sources };
}

export async function generateMetadata({ params }: PostProps): Promise<Metadata> {
    const { post } = postOf((await params).id);
    return { title: `${post.title} · urbarium`, description: post.summary };
}

export default async function Post({ params }: PostProps) {
    const { post, sources } = postOf((await params).id);
    return (
        <Article
            body={post.body}
            kind={post.date === undefined ? KINDS[post.kind] : `${KINDS[post.kind]} · ${formatDate(post.date)}`}
            sources={sources}
            title={post.title}
        >
            {post.sources.length > 0 && (
                <>
                    <h2>Quellen</h2>
                    <ul>
                        {post.sources.map(id => (
                            <li key={id}>
                                <SourceLink href={sources[id]?.link}>{sources[id]?.title ?? id}</SourceLink>
                            </li>
                        ))}
                    </ul>
                    <Credits sources={post.sources.flatMap(id => sources[id] ?? [])} />
                </>
            )}
        </Article>
    );
}
