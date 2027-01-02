import matter from 'gray-matter';

import { checkedLevel, levelOf, weakerLevel } from './level.ts';
import { readEvidence } from './mention.ts';
import { withPrecision } from './precision.ts';
import { findingHeadSchema, findingPositionSchema, ruleSchema } from './schema.ts';
import { splitSections } from './sections.ts';
import { existenceStatement } from './statement.ts';

import type { Level } from './level.ts';
import type { Mention } from './mention.ts';
import type { Period } from './period.ts';
import type { Place } from './place.ts';
import type { usageSchema } from './schema.ts';
import type { z } from 'zod';

export type Usage = z.infer<typeof usageSchema>;

/** Turns an activity into land, for example horse breeding into pasture. */
export interface Rule {
    id: string;
    name: string;
    usage: Usage;
    hectares: number;
    radius: number;
    sources: string[];
    method: string | undefined;
}

interface Spot {
    id: string;
    name: string;
    east: number;
    north: number;
    /** Only "belegt" settles the use of the land, everything else is a hint. */
    level: Level;
}

/** A source says how the land was used, or how it was not used. */
export interface UsageFinding extends Spot {
    usage: Usage;
    excluded: boolean;
    radius: number;
}

/** A source tells of an activity that needs land. The rule says how much. */
export interface ActivityFinding extends Spot {
    rule: Rule;
}

export interface Findings {
    usages: UsageFinding[];
    activities: ActivityFinding[];
}

export interface RawFinding {
    id: string;
    head: z.infer<typeof findingHeadSchema>;
    position: z.infer<typeof findingPositionSchema>;
    positionVerified: boolean;
    mentions: Mention[];
}

const DEFAULT_RADIUS = 80;

export function parseFinding(id: string, markdown: string, isVerified: (section: string) => boolean): RawFinding {
    const { data, content } = matter(markdown);
    const { position, positionVerified, mentions } = readEvidence(splitSections(content), isVerified);
    const head = findingHeadSchema.parse(data);
    return {
        id,
        head,
        position: findingPositionSchema.parse(position.fields),
        positionVerified,
        mentions: withPrecision(mentions, head.precision),
    };
}

export function parseRule(id: string, markdown: string): Rule {
    const { data, content } = matter(markdown);
    const rule = ruleSchema.parse(data);
    if (!/^## Begründung\n+\S/m.test(content)) throw new Error('ein Abschnitt „Begründung“ ist nötig');
    return {
        id,
        name: rule.name,
        usage: rule.usage,
        hectares: rule.hectares,
        radius: rule.radius,
        sources: rule.sources,
        method: rule.method,
    };
}

interface Context {
    places: readonly Place[];
    rules: readonly Rule[];
    period: Period;
    /** True for every place with a file, also if it is not part of this period (ADR 0023). */
    placeExists: (id: string) => boolean;
}

function spotOf(raw: RawFinding, { places, period, placeExists }: Context): Spot | undefined {
    const { id, head, position, positionVerified, mentions } = raw;
    const existence = checkedLevel(levelOf(existenceStatement(mentions, [], period).probability), positionVerified);
    if (!('place' in position)) {
        const { east, north, level } = position;
        return { id, name: head.name, east, north, level: weakerLevel(existence, level) };
    }
    const place = places.find(candidate => candidate.id === position.place);
    if (place === undefined) {
        if (!placeExists(position.place)) throw new Error(`Ort „${position.place}“ gibt es nicht`);
        return undefined;
    }
    const level = weakerLevel(existence, levelOf(place.position.probability));
    return { id, name: head.name, east: place.east, north: place.north, level };
}

/** Connects a finding with its place and its rule. Leaves it out if its place is missing in this period. */
function addFinding(findings: Findings, raw: RawFinding, context: Context): void {
    const spot = spotOf(raw, context);
    if (spot === undefined) return;
    const { head, position } = raw;
    if ('usage' in head) {
        const radius = position.radius ?? DEFAULT_RADIUS;
        findings.usages.push({ ...spot, usage: head.usage, excluded: head.effect === 'ist-nicht', radius });
        return;
    }
    if (position.radius !== undefined) throw new Error('bei einer Tätigkeit steht der Umkreis in der Regel');
    const rule = context.rules.find(({ id }) => id === head.activity);
    if (rule === undefined) throw new Error(`für „${head.activity}“ fehlt eine Datei in data/rules`);
    findings.activities.push({ ...spot, rule });
}

/** All findings with their places. What does not fit is reported, the others still count. */
export function collectFindings(
    raw: readonly RawFinding[],
    context: Context
): { findings: Findings; errors: string[] } {
    const findings: Findings = { usages: [], activities: [] };
    const errors = raw.flatMap(finding => {
        try {
            addFinding(findings, finding, context);
            return [];
        } catch (error) {
            return [`findings/${finding.id}.md: ${error instanceof Error ? error.message : String(error)}`];
        }
    });
    return { findings, errors };
}

/** Whether land of the second use is always land of the first: every coppice is a wood, not the other way round. */
const includes = (wide: Usage, narrow: Usage) =>
    wide === narrow || (wide === 'wald' && (narrow === 'niederwald' || narrow === 'hutewald'));

function contradict(a: UsageFinding, b: UsageFinding): boolean {
    if (a.excluded && b.excluded) return false;
    if (a.excluded) return includes(a.usage, b.usage);
    if (b.excluded) return includes(b.usage, a.usage);
    return !includes(a.usage, b.usage) && !includes(b.usage, a.usage);
}

/** Pairs of settled findings that cannot both be true at the same spot. */
export function contradictions(usages: readonly UsageFinding[]): string[] {
    const settled = usages.filter(({ level }) => level === 'belegt');
    return settled.flatMap((a, index) =>
        settled
            .slice(index + 1)
            .filter(b => contradict(a, b) && Math.hypot(a.east - b.east, a.north - b.north) < a.radius + b.radius)
            .map(b => `Befunde „${a.id}“ und „${b.id}“ widersprechen sich an derselben Stelle`)
    );
}
