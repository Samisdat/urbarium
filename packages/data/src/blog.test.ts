import { describe, expect, it } from 'vitest';

import { parseBlogPost } from './blog.ts';

const POST = "---\ntitle: Test\nsummary: Kurz\ndate: '2026-12-28'\nsources: []\n---\n\n# Test\n\nText.\n";

describe('blog posts (ADR 0037)', () => {
    it('read title, date and body', () => {
        expect(parseBlogPost('test', POST)).toMatchObject({ id: 'test', date: '2026-12-28', body: 'Text.' });
    });

    it.each([
        ['an unquoted date', POST.replace("'2026-12-28'", '2026-12-28')],
        ['a missing date', POST.replace("date: '2026-12-28'\n", '')],
        ['a heading that is not the title', POST.replace('# Test', '# Anders')],
    ])('rejects %s', (_, markdown) => {
        expect(() => parseBlogPost('test', markdown)).toThrow();
    });
});
