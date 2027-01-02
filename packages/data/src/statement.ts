import type { Mention } from './mention.ts';
import type { Period } from './period.ts';
import type { SourceKind } from './source.ts';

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
    /** The article that explains an own assumption (ADR 0031). */
    method?: string | undefined;
}

interface Estimate {
    probability: number;
    reason: string;
}

const inSteps = (value: number) => Math.floor(value / 5) * 5;

/** How much a kind of source counts. Set, not measured (ADR 0031). */
const WEIGHTS = {
    zeitquelle: 1,
    forschung: 1,
    inventar: 0.9,
    geodaten: 1,
    heimatkunde: 0.7,
    nachschlagewerk: 0.6,
    presse: 0.5,
} as const satisfies Record<SourceKind, number>;

// shortcut: module state set once by loadDataset, pass the weights down if datasets ever load side by side.
let weightOf: (source: string) => number = () => 1;

/** Unknown sources count fully, so tests without sources keep the values of ADR 0019. */
export function useSourceKinds(kinds: Readonly<Record<string, SourceKind>>): void {
    weightOf = source => WEIGHTS[kinds[source] ?? 'forschung'];
}

/** The strongest source decides. An assumption without sources keeps its value. */
const weighed = (value: number, sources: readonly string[]) =>
    sources.length === 0 ? value : inSteps(value * Math.max(...sources.map(source => weightOf(source))));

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
    reason: (period: Period) => string;
}

const EXISTENCE = {
    within: { base: 90, most: 95, reason: ({ from, to }) => `In der Zeit von ${from} bis ${to} genannt.` },
    around: {
        base: 90,
        most: 95,
        reason: ({ from, to }) => `Vor ${from} und nach ${to} genannt, dazwischen also wohl auch da.`,
    },
    before: {
        base: 70,
        most: 80,
        reason: ({ from }) => `Vor ${from} genannt oder in einem Zeitraum, der davor beginnt.`,
    },
    after: {
        base: 60,
        most: 70,
        reason: ({ to }) => `Erst nach ${to} genannt oder in einem Zeitraum, der bis danach reicht.`,
    },
    late: { base: 25, most: 25, reason: ({ lateAfter }) => `Erst nach ${lateAfter} genannt.` },
} satisfies Record<string, Rule>;

/** Land changed hands more often than villages vanished. */
const LORD = {
    within: {
        base: 90,
        most: 95,
        reason: ({ from, to }) => `In der Zeit von ${from} bis ${to} als Herr genannt.`,
    },
    before: {
        base: 60,
        most: 70,
        reason: ({ year, from }) => `Vor ${from} als Herr genannt, um ${year} also wohl noch.`,
    },
    open: { base: 60, most: 70, reason: ({ to }) => `Die Quelle kann auch die Zeit nach ${to} meinen.` },
} satisfies Record<string, Rule>;

const apply = ({ base, most, reason }: Rule, events: number, period: Period): Estimate => ({
    probability: Math.min(most, base + 5 * (events - 1)),
    reason: reason(period),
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

/** All years that the mention can mean speak for the map directly (ADR 0025). */
const isWithin = (mention: Mention, { from, to }: Period) => mention.from >= from && mention.to <= to;

function estimateExistence(mentions: readonly Mention[], period: Period): Estimate {
    const { from, to, lateAfter } = period;
    if (mentions.some(mention => mention.stillStanding && mention.to <= to)) {
        return { probability: 100, reason: `Der Bau ist älter als ${to} und steht heute noch.` };
    }
    const use = (rule: Rule) => apply(rule, countEvents(mentions), period);
    if (mentions.some(mention => isWithin(mention, period))) return use(EXISTENCE.within);
    // Whoever may lie outside counts as outside: "13th century" can mean 1201.
    const before = mentions.some(mention => mention.from < from);
    if (before && mentions.some(mention => mention.from > to)) return use(EXISTENCE.around);
    if (before) return use(EXISTENCE.before);
    return use(mentions.some(mention => mention.from <= lateAfter) ? EXISTENCE.after : EXISTENCE.late);
}

function estimateLord(mentions: readonly Mention[], period: Period): Estimate {
    const use = (rule: Rule) => apply(rule, countEvents(mentions), period);
    if (mentions.some(mention => isWithin(mention, period))) return use(LORD.within);
    return use(mentions.some(({ from }) => from < period.from) ? LORD.before : LORD.open);
}

const toReference = ({ source, title, link }: Mention): Reference => ({ source, mention: title, link });

/** Counts what is checked in full and everything together by half, whichever is more. */
function fromMentions(mentions: readonly Mention[], estimate: (mentions: readonly Mention[]) => Estimate): Statement {
    const sourcesOf = (some: readonly Mention[]) => some.map(({ source }) => source);
    const all = estimate(mentions);
    const whole = weighed(all.probability, sourcesOf(mentions));
    const checked = mentions.filter(({ verified }) => verified);
    const proven = checked.length === 0 ? 0 : weighed(estimate(checked).probability, sourcesOf(checked));
    return {
        probability: Math.max(proven, unchecked(whole)),
        whenChecked: whole,
        reason: all.reason,
        references: mentions.map(toReference),
    };
}

export const existenceStatement = (mentions: readonly Mention[], hints: readonly string[], period: Period): Statement =>
    fromMentions(mentions, some => withHints(some, hints, direct => estimateExistence(direct, period)));

/** The mentions have to be those up to the end of the period that name any lord. */
export function lordStatement(
    mentions: readonly Mention[],
    lord: string,
    hints: readonly string[],
    period: Period
): Statement {
    const disputed = mentions.some(mention => mention.lord !== lord);
    const estimate = (some: readonly Mention[]) => {
        const { probability, reason } = withHints(some, hints, direct => estimateLord(direct, period));
        if (!disputed) return { probability, reason };
        return { probability: Math.min(probability, 50), reason: `${reason} Andere Quellen nennen einen anderen.` };
    };
    return fromMentions(
        mentions.filter(mention => mention.lord === lord),
        estimate
    );
}

/**
 * Something that only claims to be true for the year of its mention, like who held a farm in 1182.
 * If only research says who is meant, it counts half (ADR 0030).
 */
export const yearStatement = (mention: Mention, indirect = false): Statement =>
    fromMentions([mention], () =>
        indirect
            ? {
                  probability: 45,
                  reason: `Gilt für das Jahr ${mention.title}. Wer gemeint ist, sagt nur die Forschung.`,
              }
            : { probability: 90, reason: `Gilt für das Jahr ${mention.title}.` }
    );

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
    /** Of a churchyard: people were buried here around the time of the map (ADR 0034). */
    kirchhof: { probability: 80, reason: 'An der alten Kirche ist ein Kirchhof überliefert.' },
    pfarrkirche: { probability: 70, reason: 'Zu einer Pfarrkirche gehörte in der Regel ein Kirchhof.' },
    /** Of the patron of a church, and of the day of its yearly feast (ADR 0042). */
    zeitgenoessisch: { probability: 90, reason: 'Eine Quelle bis 1350 nennt den Patron.' },
    spaeter: { probability: 60, reason: 'Der Patron ist erst nach 1350 genannt.' },
    inschrift: { probability: 80, reason: 'Der Tag der Weihe ist überliefert.' },
    patronstag: { probability: 30, reason: 'Nur aus dem Patron erschlossen.' },
    /** Of ground that people changed later: the height is right to about ten metres. */
    altkarte: { probability: 80, reason: 'Höhen nach einer Karte von vor dem Eingriff.' },
    umgebung: { probability: 50, reason: 'Höhen aus dem unveränderten Gelände ringsum geschätzt.' },
    /** Of a tie of blood or marriage, or of somebody to a family (ADR 0030). */
    genannt: { probability: 90, reason: 'Eine Quelle nennt die Verwandtschaft.' },
    erschlossen: { probability: 60, reason: 'Die Forschung schließt darauf.' },
    /** Of the course of a line. */
    ueberrest: { probability: 100, reason: 'Der Verlauf ist im Gelände noch zu sehen.' },
    tal: { probability: 80, reason: 'Das Tal ist alt, das genaue Bett ist unbekannt.' },
    rekonstruktion: { probability: 60, reason: 'Verlauf nach einer Rekonstruktion der Forschung.' },
    verlauf: { probability: 40, reason: 'Verlauf nur nach der Karte von 1846.' },
    stationen: { probability: 20, reason: 'Nur Orte am Weg sind überliefert, dazwischen ist er grob verbunden.' },
    annahme: { probability: 30, reason: 'Verlauf angenommen, nach dem heutigen Gelände.' },
} satisfies Record<string, Estimate>;

export type Ground = keyof typeof GROUNDS;

/** Courses that exclude each other share the hundred percent, so none of them can look settled (ADR 0027). */
export function disputedStatement(statement: Statement, courses: number): Statement {
    if (courses < 2) return statement;
    const most = inSteps(100 / courses);
    return {
        ...statement,
        probability: Math.min(statement.probability, most),
        whenChecked: Math.min(statement.whenChecked, most),
        reason: `${statement.reason} Für dieses Stück kommen ${courses} Verläufe infrage.`,
    };
}

export function groundStatement(
    ground: Ground,
    sources: readonly string[],
    verified: boolean,
    method?: string
): Statement {
    const probability = weighed(GROUNDS[ground].probability, sources);
    const { reason } = GROUNDS[ground];
    return {
        probability: verified ? probability : unchecked(probability),
        whenChecked: probability,
        reason,
        references: sources.map(source => ({ source, mention: undefined, link: undefined })),
        method,
    };
}

/** The link of a section leads to its first source. */
export const withLink = (statement: Statement, link: string | undefined): Statement => ({
    ...statement,
    references: statement.references.map((reference, index) => (index === 0 ? { ...reference, link } : reference)),
});
