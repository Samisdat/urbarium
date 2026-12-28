/** The few blocks the posts in data/methods and data/blog use. Anything else stays a paragraph. */
export type Block =
    | { kind: 'heading'; level: 2 | 3; text: string }
    | { kind: 'paragraph'; text: string }
    | { kind: 'list'; ordered: boolean; items: string[] }
    | { kind: 'image'; name: string; alt: string; caption: string };

export type Span = { kind: 'text' | 'strong' | 'code'; text: string };

/** ![What it shows](name.webp "Caption"), alone in its paragraph. The file is in public/images. */
const IMAGE = /^!\[([^\]]+)\]\(([a-z0-9-]+\.webp) "([^"]+)"\)$/;
const ITEM = /^(?:- |\d+\. )/;

function parseImage(text: string): Block {
    const [, alt, name, caption] = IMAGE.exec(text) ?? [];
    if (alt === undefined || name === undefined || caption === undefined) {
        throw new Error(`Ein Bild braucht Beschreibung, Datei und Unterschrift: ${text}`);
    }
    return { kind: 'image', name, alt, caption };
}

// shortcut: only headings, paragraphs, flat lists, images, bold and code; add a markdown library once articles need more.
export function parseBlocks(markdown: string): Block[] {
    return markdown
        .trim()
        .split(/\n\s*\n/)
        .map((chunk): Block => {
            const heading = /^(#{2,3}) (.+)$/.exec(chunk);
            if (heading?.[1] !== undefined && heading[2] !== undefined && !chunk.includes('\n')) {
                return { kind: 'heading', level: heading[1].length === 2 ? 2 : 3, text: heading[2] };
            }
            const lines = chunk.split('\n');
            const text = lines.map(line => line.trim()).join(' ');
            if (text.startsWith('![')) return parseImage(text);
            if (!ITEM.test(lines[0] ?? '')) return { kind: 'paragraph', text };
            const items: string[] = [];
            for (const line of lines) {
                if (ITEM.test(line)) items.push(line.replace(ITEM, ''));
                else items[items.length - 1] += ` ${line.trim()}`;
            }
            return { kind: 'list', ordered: /^\d/.test(lines[0] ?? ''), items };
        });
}

export function parseSpans(text: string): Span[] {
    return text
        .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
        .filter(part => part !== '')
        .map((part): Span => {
            if (part.startsWith('**') && part.endsWith('**')) return { kind: 'strong', text: part.slice(2, -2) };
            if (part.startsWith('`') && part.endsWith('`')) return { kind: 'code', text: part.slice(1, -1) };
            return { kind: 'text', text: part };
        });
}
