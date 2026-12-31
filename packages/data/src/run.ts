import type { Run } from './sample.ts';
import type { Entry } from './steps.ts';

/** Shows a spot next to the entry, so the reviewer need not search. */
const MAP = 'https://urbarium-nu.vercel.app/karte';

export interface Frame {
    step: string;
    area: string;
    number: number;
    seed: string;
    date: string;
    commit: string;
    /** Version of the list of sources, only for steps that read. */
    sources: string | undefined;
    drawn: number;
    total: number;
}

const field = (text: string, name: string) =>
    text
        .split('\n')
        .find(line => line.startsWith(`- ${name}:`))
        ?.slice(name.length + 3)
        .trim();

/** "04-baeche-360-5680.md", and "04-baeche-360-5680-2.md" for the second run on the same sheet. */
export const runName = (step: string, area: string, attempt: number): string =>
    `${step}-${area}${attempt === 1 ? '' : `-${attempt}`}`;

/** Everything a script can know. The rest is filled in by whoever runs the step and by Bastian. */
export function runFrame({ step, area, number, seed, date, commit, sources, drawn, total }: Frame): string {
    const title = `Schritt ${step.slice(0, 2)}, ${area === 'gesamt' ? 'ganzes Gebiet' : `Blatt ${area}`}`;
    return [
        `# ${title}`,
        '',
        `- Lauf: ${number}`,
        `- Gebiet: ${area}`,
        `- Datum: ${date}`,
        `- Commit: ${commit}`,
        '- Rohdaten:',
        `- Quellenliste:${sources === undefined ? '' : ` Fassung ${sources}`}`,
        '- Eingetragen, geändert, verworfen:',
        '- Treffer in Düssel und in Kaiserswerth:',
        `- Stichprobe: Startwert ${seed}, ${drawn} von ${total} gezogen`,
        '- Geprüft:',
        '- Fehler:',
        '- Gesucht und nicht gefunden:',
        '- Offene Fragen:',
        '',
    ].join('\n');
}

const count = (text: string, name: string): number | undefined => {
    const value = field(text, name) ?? '';
    if (value === '') return undefined;
    if (!/^\d+$/.test(value)) throw new Error(`„${name}“ braucht eine Zahl, da steht „${value}“`);
    return Number(value);
};

/** Reads a protocol back. Its result decides how many entries the next sheet gets. */
export function parseRun(text: string): Run {
    const number = count(text, 'Lauf');
    const area = field(text, 'Gebiet');
    if (number === undefined || area === undefined) throw new Error('„Lauf“ und „Gebiet“ fehlen');
    const drawn = Number(/(\d+) von \d+ gezogen/.exec(field(text, 'Stichprobe') ?? '')?.[1]);
    const [checked, mistakes] = [count(text, 'Geprüft'), count(text, 'Fehler')];
    if (checked === undefined && mistakes === undefined) return { number, area, result: undefined };
    if (checked === undefined || mistakes === undefined) throw new Error('„Geprüft“ und „Fehler“ gehören zusammen');
    if (checked !== drawn) throw new Error(`gezogen sind ${drawn}, geprüft ${checked}`);
    if (mistakes > checked) throw new Error('mehr Fehler als geprüfte Einträge');
    return { number, area, result: { checked, mistakes } };
}

/** One card in solarsteinn for every entry that is no Markdown file. */
export function entryList(name: string, entries: readonly Entry[]): string {
    const cards = entries.map(({ name: title, id, at, file, note }) =>
        [
            `## ${title}`,
            '',
            `- id: ${id}`,
            `- file: ${file}`,
            ...(at === undefined ? [] : [`- karte: ${MAP}#${at.join(',')},2.00`]),
            '',
            note ?? '',
            '',
        ].join('\n')
    );
    return [`# Stichprobe ${name}`, '', ...cards].join('\n');
}
