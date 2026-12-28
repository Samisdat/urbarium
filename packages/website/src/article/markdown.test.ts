import { describe, expect, it } from 'vitest';

import { parseBlocks, parseSpans } from './markdown.ts';

describe('articles', () => {
    it('read headings, paragraphs and lists with wrapped lines', () => {
        const text = '## Wie viel\n\nErste Zeile\nzweite Zeile.\n\n1. Eins\n   weiter.\n2. Zwei\n\n- Punkt';
        expect(parseBlocks(text)).toEqual([
            { kind: 'heading', level: 2, text: 'Wie viel' },
            { kind: 'paragraph', text: 'Erste Zeile zweite Zeile.' },
            { kind: 'list', ordered: true, items: ['Eins weiter.', 'Zwei'] },
            { kind: 'list', ordered: false, items: ['Punkt'] },
        ]);
    });

    it('read an image with its description and caption', () => {
        expect(parseBlocks('![Ein Weg](/images/a/b.webp "Der Weg")')).toEqual([
            { kind: 'image', src: '/images/a/b.webp', alt: 'Ein Weg', caption: 'Der Weg' },
        ]);
    });

    it.each(['![](/images/a/b.webp "Der Weg")', '![Ein Weg](/images/a/b.webp)'])(
        'reject the incomplete image %s',
        text => {
            expect(() => parseBlocks(text)).toThrow('Bild ohne');
        }
    );

    it('mark bold text and source ids', () => {
        expect(parseSpans('**Wald:** nach `bork-1998`, S. 2')).toEqual([
            { kind: 'strong', text: 'Wald:' },
            { kind: 'text', text: ' nach ' },
            { kind: 'code', text: 'bork-1998' },
            { kind: 'text', text: ', S. 2' },
        ]);
    });
});
