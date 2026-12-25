/** One row of a monument list in the German Wikipedia. Only facts leave this module, no describing texts (ADR 0011). */
export interface Row {
    name: string;
    address: string;
    built: string;
    number: string;
    /** The description says "medieval" or names a century. The text itself is not kept. */
    hint: string;
    latitude: number | undefined;
    longitude: number | undefined;
}

const START = /\{\{\s*Denkmalliste[^{|}]*Tabellenzeile/g;

/** Splits at the pipes of the template itself, not at those of links and templates inside it. */
function fieldsAt(text: string, start: number): string[] {
    const fields: string[] = [];
    let depth = 0;
    let from = start;
    for (let index = start; index < text.length; index += 1) {
        const pair = text.slice(index, index + 2);
        if (pair === '{{' || pair === '[[') {
            depth += 1;
            index += 1;
        } else if (pair === '}}' || pair === ']]') {
            depth -= 1;
            if (depth === 0) return [...fields, text.slice(from, index)].slice(1);
            index += 1;
        } else if (text[index] === '|' && depth === 1) {
            fields.push(text.slice(from, index));
            from = index + 1;
        }
    }
    throw new Error(`Vorlage ohne Ende: ${text.slice(start, start + 80)}`);
}

export const plain = (text: string): string =>
    text
        .replaceAll(/<!--[\s\S]*?-->/g, '')
        .replaceAll(/<ref[^>]*\/>/g, '')
        .replaceAll(/<ref[\s\S]*?<\/ref>/g, '')
        .replaceAll(/<[^>]*>/g, ' ')
        .replaceAll(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
        .replaceAll(/\{\{[^{}]*\}\}/g, '')
        .replaceAll(/&nbsp;|&#160;/g, ' ')
        .replaceAll("''", '')
        .replaceAll(/\s+/g, ' ')
        .trim();

const degrees = (text: string): number | undefined => {
    const value = Number(text.replace(',', '.'));
    return text === '' || Number.isNaN(value) || value === 0 ? undefined : value;
};

export function readRows(wikitext: string): Row[] {
    const text = wikitext.replaceAll(/<!--[\s\S]*?-->/g, '');
    return [...text.matchAll(START)].map(({ index }) => {
        const fields = new Map(
            fieldsAt(text, index).map(field => {
                const cut = field.indexOf('=');
                return [field.slice(0, cut).trim(), plain(field.slice(cut + 1))] as const;
            })
        );
        const get = (key: string) => fields.get(key) ?? '';
        const described = get('Beschreibung');
        const name = get('Bezeichnung') || get('Beschriftung');
        const hint =
            /mittelalter|(?<!\d)(?:7|8|9|1[0-3])\. ?(?:Jh|Jahrhundert)/i.exec(`${name} ${described}`)?.[0] ?? '';
        return {
            name,
            address: [get('Adresse'), get('Ortsteil')].filter(Boolean).join(', '),
            built: get('Bauzeit'),
            number: get('Nummer') || get('Nummer_Denkmalliste'),
            hint,
            latitude: degrees(get('NS')),
            longitude: degrees(get('EW')),
        };
    });
}
