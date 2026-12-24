import type { Mention } from './mention.ts';

/** Where a statement comes from. A mention brings its year and page, everything else only the source. */
interface Reference {
    source: string;
    /** "1182" or "um 1290" */
    mention: string | undefined;
    link: string | undefined;
}

/** One piece of information on the map with its sources and how likely it is true (ADR 0019). */
export interface Statement {
    /** Percent in steps of five, so that it does not look more exact than it is. */
    probability: number;
    /** What the probability becomes once a human has accepted everything it rests on. */
    whenChecked: number;
    reason: string;
    references: Reference[];
}

interface Estimate {
    probability: number;
    reason: string;
}

/** Around 1300, see ADR 0008. */
const WINDOW = { from: 1250, to: 1350 } as const;
/** A later source still says something about 1300, but the map of 1846 hardly does. */
const LATE = 1500;

const inSteps = (value: number) => Math.floor(value / 5) * 5;

/** Reading and typing mistakes are likely, so nothing unchecked counts more than half (ADR 0010). */
const unchecked = (value: number) => inSteps(value / 2);

/** Neighbouring years usually mean the same event, dated differently by two authors. */
function countEvents(mentions: readonly Mention[]): number {
    const years = mentions.map(({ year }) => year).sort((a, b) => a - b);
    return years.filter((year, index) => index === 0 || year - (years[index - 1] ?? 0) > 1).length;
}

interface Rule {
    /** Percent for one source. */
    base: number;
    /** Percent that all sources together can reach. */
    most: number;
    reason: string;
}

const EXISTENCE = {
    within: { base: 90, most: 95, reason: 'In der Zeit von 1250 bis 1350 genannt.' },
    around: { base: 90, most: 95, reason: 'Vor 1250 und nach 1350 genannt, dazwischen also wohl auch da.' },
    before: { base: 70, most: 80, reason: 'Nur vor 1250 genannt.' },
    after: { base: 60, most: 70, reason: 'Erst nach 1350 genannt.' },
    late: { base: 25, most: 25, reason: 'Erst nach 1500 genannt.' },
} satisfies Record<string, Rule>;

/** Land changed hands more often than villages vanished. */
const LORD = {
    within: { base: 90, most: 95, reason: 'In der Zeit von 1250 bis 1350 als Grundherr genannt.' },
    before: { base: 60, most: 70, reason: 'Vor 1250 als Grundherr genannt, um 1300 also wohl noch.' },
} satisfies Record<string, Rule>;

const apply = ({ base, most, reason }: Rule, events: number): Estimate => ({
    probability: Math.min(most, base + 5 * (events - 1)),
    reason,
});

/** A source that only hints at something is worth half and never adds to others. */
function withHints(
    mentions: readonly Mention[],
    hints: readonly string[],
    estimate: (mentions: readonly Mention[]) => Estimate
): Estimate {
    const direct = mentions.filter(({ title }) => !hints.includes(title));
    if (direct.length > 0) return estimate(direct);
    const { probability, reason } = estimate(mentions);
    return { probability: inSteps(probability / 2), reason: `${reason} Die Quelle sagt es nur indirekt.` };
}

function estimateExistence(mentions: readonly Mention[]): Estimate {
    if (mentions.some(({ year, stillStanding }) => stillStanding && year <= WINDOW.to)) {
        return { probability: 100, reason: 'Der Bau ist älter als 1350 und steht heute noch.' };
    }
    const events = countEvents(mentions);
    const years = mentions.map(({ year }) => year);
    const before = years.some(year => year < WINDOW.from);
    if (years.some(year => year >= WINDOW.from && year <= WINDOW.to)) return apply(EXISTENCE.within, events);
    if (before && years.some(year => year > WINDOW.to)) return apply(EXISTENCE.around, events);
    if (before) return apply(EXISTENCE.before, events);
    return apply(years.some(year => year <= LATE) ? EXISTENCE.after : EXISTENCE.late, events);
}

const estimateLord = (mentions: readonly Mention[]): Estimate =>
    apply(mentions.some(({ year }) => year >= WINDOW.from) ? LORD.within : LORD.before, countEvents(mentions));

const toReference = ({ source, title, link }: Mention): Reference => ({ source, mention: title, link });

/** Counts what is checked in full and everything together by half, whichever is more. */
function fromMentions(mentions: readonly Mention[], estimate: (mentions: readonly Mention[]) => Estimate): Statement {
    const all = estimate(mentions);
    const checked = mentions.filter(({ verified }) => verified);
    const proven = checked.length === 0 ? 0 : estimate(checked).probability;
    return {
        probability: Math.max(proven, unchecked(all.probability)),
        whenChecked: all.probability,
        reason: all.reason,
        references: mentions.map(toReference),
    };
}

export const existenceStatement = (mentions: readonly Mention[], hints: readonly string[]): Statement =>
    fromMentions(mentions, some => withHints(some, hints, estimateExistence));

/** The mentions have to be those up to 1350 that name any lord. */
export function lordStatement(mentions: readonly Mention[], lord: string, hints: readonly string[]): Statement {
    const disputed = mentions.some(mention => mention.lord !== lord);
    const estimate = (some: readonly Mention[]) => {
        const { probability, reason } = withHints(some, hints, estimateLord);
        if (!disputed) return { probability, reason };
        return { probability: Math.min(probability, 50), reason: `${reason} Andere Quellen nennen einen anderen.` };
    };
    return fromMentions(
        mentions.filter(mention => mention.lord === lord),
        estimate
    );
}

/** Something that only claims to be true for the year of its mention, like who held a farm in 1182. */
export const yearStatement = (mention: Mention): Statement =>
    fromMentions([mention], () => ({ probability: 90, reason: `Gilt für das Jahr ${mention.title}.` }));

const GROUNDS = {
    /** Of a position: the place lay at most 200 m from the point. */
    bau: { probability: 100, reason: 'Der Bau oder ein Rest davon steht heute noch an dieser Stelle.' },
    nachfolger: { probability: 80, reason: 'Ein späterer Bau steht vermutlich an derselben Stelle.' },
    ortskern: { probability: 80, reason: 'Punkt im alten Ortskern.' },
    karte: { probability: 50, reason: 'Nur nach der Karte von 1846.' },
    ungefaehr: { probability: 25, reason: 'Der Punkt ist nur ungefähr.' },
    /** Of a number of people: the true number lies within the range. */
    gezaehlt: { probability: 90, reason: 'Eine Quelle der Zeit zählt die Haushalte.' },
    abgeleitet: { probability: 60, reason: 'Aus Angaben einer Quelle der Zeit berechnet.' },
    geschaetzt: { probability: 40, reason: 'Aus einer viel jüngeren Quelle zurückgeschätzt.' },
    angenommen: { probability: 20, reason: 'Eigene Annahme ohne Quelle.' },
    /** Of ground that people changed later: the height is right to about ten metres. */
    altkarte: { probability: 80, reason: 'Höhen nach einer Karte von vor dem Eingriff.' },
    umgebung: { probability: 50, reason: 'Höhen aus dem unveränderten Gelände ringsum geschätzt.' },
    /** Of the course of a line. */
    ueberrest: { probability: 100, reason: 'Der Verlauf ist im Gelände noch zu sehen.' },
    tal: { probability: 80, reason: 'Das Tal ist alt, das genaue Bett ist unbekannt.' },
    verlauf: { probability: 40, reason: 'Verlauf nur nach der Karte von 1846.' },
} satisfies Record<string, Estimate>;

export type Ground = keyof typeof GROUNDS;

export function groundStatement(ground: Ground, sources: readonly string[], verified: boolean): Statement {
    const { probability, reason } = GROUNDS[ground];
    return {
        probability: verified ? probability : unchecked(probability),
        whenChecked: probability,
        reason,
        references: sources.map(source => ({ source, mention: undefined, link: undefined })),
    };
}
