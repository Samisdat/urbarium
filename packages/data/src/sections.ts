export interface Section {
    title: string;
    fields: Record<string, string>;
    prose: string;
    /** The section as it stands in the file, heading included. This is what a verdict belongs to. */
    text: string;
}

const FIELD = /^- ([^:]+): (.+)$/;

function toSection(block: string): Section {
    const [heading = '', ...lines] = block.split('\n');
    const title = heading.trim();
    const fields: Record<string, string> = {};
    const prose: string[] = [];
    for (const line of lines) {
        const match = FIELD.exec(line);
        const key = match?.[1];
        const value = match?.[2];
        if (key === undefined || value === undefined) {
            prose.push(line);
        } else if (Object.hasOwn(fields, key)) {
            throw new Error(`„${title}“: Feld „${key}“ steht doppelt`);
        } else {
            fields[key] = value.trim();
        }
    }
    return { title, fields, prose: prose.join('\n').trim(), text: `## ${block}` };
}

/** Splits a place file into its second-level sections, the same units solarsteinn judges (ADR 0010). */
export function splitSections(markdown: string): Section[] {
    const sections = markdown.split(/^## /m).slice(1).map(toSection);
    const texts = new Set(sections.map(({ text }) => text.trim()));
    if (texts.size < sections.length) throw new Error('zwei Abschnitte sind wortgleich');
    return sections;
}
