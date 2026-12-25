import { z } from 'zod';

import { request } from '../download.ts';

import type { Net } from '../download.ts';

const API = 'https://de.wikipedia.org/w/api.php';
const LISTS: readonly Record<string, string>[] = [
    ...['Bodendenkmäler', 'Baudenkmäler'].map(kind => ({
        generator: 'categorymembers',
        gcmtitle: `Kategorie:Liste (${kind} in Nordrhein-Westfalen)`,
        gcmnamespace: '0',
        gcmlimit: '50',
    })),
    // The lists of Cologne are missing in that category.
    { generator: 'allpages', gapprefix: 'Liste der Baudenkmäler im Kölner Stadtteil', gaplimit: '50' },
];

const answerSchema = z.object({
    continue: z.record(z.string(), z.string()).optional(),
    query: z
        .object({
            pages: z.array(
                z.object({
                    title: z.string(),
                    revisions: z
                        .array(z.object({ slots: z.object({ main: z.object({ content: z.string() }) }) }))
                        .optional(),
                })
            ),
        })
        .optional(),
});

/** Title and wikitext of every list. Long answers come in parts, so a page can appear first without its text. */
export async function fetchLists(net: Net, onProgress: (count: number) => void): Promise<Map<string, string>> {
    const texts = new Map<string, string>();
    for (const list of LISTS) {
        const before = texts.size;
        let next: Record<string, string> | undefined = {};
        while (next !== undefined) {
            const query = new URLSearchParams({
                action: 'query',
                format: 'json',
                formatversion: '2',
                prop: 'revisions',
                rvprop: 'content',
                rvslots: 'main',
                ...list,
                ...next,
            });
            const text = Buffer.from(await request(`${API}?${query.toString()}`, net)).toString('utf8');
            if (text.startsWith('{"error"')) throw new Error(`Wikipedia meldet: ${text.slice(0, 300)}`);
            const answer = answerSchema.parse(JSON.parse(text));
            for (const { title, revisions } of answer.query?.pages ?? []) {
                const content = revisions?.[0]?.slots.main.content;
                if (content !== undefined) texts.set(title, content);
            }
            onProgress(texts.size);
            next = answer.continue;
        }
        if (texts.size === before) throw new Error(`Keine Listen gefunden: ${Object.values(list).join(', ')}`);
    }
    return texts;
}
