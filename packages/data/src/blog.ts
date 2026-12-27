import matter from 'gray-matter';
import { z } from 'zod';

import { parseMethod } from './method.ts';
import { id, text } from './schema.ts';

import type { Method } from './method.ts';
import type { ReadAll } from './society.ts';

const blogSchema = z.strictObject({
    title: text,
    summary: text,
    // Quoted in the file, unquoted YAML would turn it into a Date.
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'ein Datum wie "2026-12-28"'),
    sources: z.array(id),
});

/** A short post on what happens on the map, for readers without background (ADR 0037). */
export interface BlogPost {
    id: string;
    title: string;
    summary: string;
    date: string;
    sources: string[];
    /** Markdown below the title. */
    body: string;
}

export function parseBlogPost(id: string, markdown: string): BlogPost {
    const { data, content } = matter(markdown);
    const head = blogSchema.parse(data);
    const [first, ...rest] = content.trim().split('\n');
    if (first !== `# ${head.title}`) throw new Error('die erste Zeile ist „# “ und der Titel');
    return { id, ...head, body: rest.join('\n').trim() };
}

/** Both kinds of posts: articles on how the map is made (ADR 0031) and the blog (ADR 0037). */
export function readPosts(readAll: ReadAll): { methods: Method[]; blog: BlogPost[] } {
    return { methods: readAll('methods', '.md', parseMethod), blog: readAll('blog', '.md', parseBlogPost) };
}
