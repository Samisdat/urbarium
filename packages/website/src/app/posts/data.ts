import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { loadDataset } from '@urbarium/data';

import { parseBlocks } from '../../article/markdown.ts';

const DATA = resolve(process.cwd(), '../../data');
const IMAGES = resolve(process.cwd(), 'public/images');

/** The two kinds of posts and how the page names them (ADR 0037). */
export const KINDS = { vorgehen: 'So gehe ich vor', blog: 'Blog' } as const;

/** Every post of both kinds and the sources they name, read once at build time. */
export function readPosts() {
    const { methods, blog, sources, errors } = loadDataset(DATA);
    if (errors.length > 0) throw new Error(errors.join('\n'));
    const posts = [
        ...methods.map(method => ({ ...method, kind: 'vorgehen' as const, date: undefined })),
        // Newest first.
        ...blog.toSorted((a, b) => b.date.localeCompare(a.date)).map(post => ({ ...post, kind: 'blog' as const })),
    ];
    const ids = posts.map(({ id }) => id);
    const twice = ids.filter((id, index) => ids.indexOf(id) !== index);
    if (twice.length > 0) throw new Error(`Beiträge mit derselben Kennung: ${twice.join(', ')}`);
    for (const { id, body } of posts) {
        for (const block of parseBlocks(body)) {
            if (block.kind === 'image' && !existsSync(resolve(IMAGES, block.name))) {
                throw new Error(`Beitrag ${id}: Bild ${block.name} fehlt`);
            }
        }
    }
    return { posts, sources };
}

export function formatDate(date: string) {
    return new Date(date).toLocaleDateString('de-DE', { dateStyle: 'long', timeZone: 'UTC' });
}
