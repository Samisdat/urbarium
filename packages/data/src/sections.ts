export interface Section {
    title: string;
    fields: Record<string, string>;
    prose: string;
}

const FIELD = /^- ([^:]+): (.+)$/;

function toSection(title: string, lines: readonly string[]): Section {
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
    return { title, fields, prose: prose.join('\n').trim() };
}

/** Splits a place file into its second-level sections, the same units solarsteinn judges (ADR 0010). */
export function splitSections(markdown: string): Section[] {
    return markdown
        .split(/^## /m)
        .slice(1)
        .map(block => {
            const [title = '', ...lines] = block.split('\n');
            return toSection(title.trim(), lines);
        });
}
