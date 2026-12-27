import { Article } from '../../../article/Article.tsx';
import { SourceLink } from '../../../map/Certainty.tsx';
import { Credits } from '../../../map/Credits.tsx';
import { readMethods } from '../data.ts';

import type { Metadata } from 'next';

interface MethodProps {
    params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => readMethods().methods.map(({ id }) => ({ id }));

function methodOf(id: string) {
    const { methods, sources } = readMethods();
    const method = methods.find(other => other.id === id);
    if (method === undefined) throw new Error(`Artikel „${id}“ gibt es nicht`);
    return { method, sources };
}

export async function generateMetadata({ params }: MethodProps): Promise<Metadata> {
    const { method } = methodOf((await params).id);
    return { title: `${method.title} · urbarium`, description: method.summary };
}

export default async function Method({ params }: MethodProps) {
    const { method, sources } = methodOf((await params).id);
    return (
        <Article
            body={method.body}
            sources={sources}
            title={method.title}
        >
            {method.sources.length > 0 && (
                <>
                    <h2>Quellen</h2>
                    <ul>
                        {method.sources.map(id => (
                            <li key={id}>
                                <SourceLink href={sources[id]?.link}>{sources[id]?.title ?? id}</SourceLink>
                            </li>
                        ))}
                    </ul>
                    <Credits sources={method.sources.flatMap(id => sources[id] ?? [])} />
                </>
            )}
        </Article>
    );
}
