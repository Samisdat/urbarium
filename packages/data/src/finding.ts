import matter from 'gray-matter';

import { checkedLevel, levelOf, weakerLevel } from './level.ts';
import { readEvidence } from './mention.ts';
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
    return {
        id,
        head: findingHeadSchema.parse(data),
        position: findingPositionSchema.parse(position.fields),
        positionVerified,
        mentions,
    };
}

export function parseRule(id: string, markdown: string): Rule {
    const { data, content } = matter(markdown);
    const rule = ruleSchema.parse(data);
    if (!/^## Begründung\n+\S/m.test(content)) throw new Error('ein Abschnitt „Begründung“ ist nötig');
    return {
        id,
        name: rule.name,
        usage: rule.nutzung,
        hectares: rule.hektar,
        radius: rule.umkreis,
        sources: rule.quellen,
    };
}

interface Context {
    places: readonly Place[];
    rules: readonly Rule[];
    period: Period;
}

function spotOf(raw: RawFinding, { places, period }: Context): Spot {
    const { id, head, position, positionVerified, mentions } = raw;
    const existence = checkedLevel(levelOf(existenceStatement(mentions, [], period).probability), positionVerified);
    if (!('Ort' in position)) {
        const { Ost: east, Nord: north, Stufe } = position;
        return { id, name: head.name, east, north, level: weakerLevel(existence, Stufe) };
    }
    const place = places.find(candidate => candidate.id === position.Ort);
    if (place === undefined) throw new Error(`Ort „${position.Ort}“ gibt es nicht`);
    const level = weakerLevel(existence, levelOf(place.position.probability));
    return { id, name: head.name, east: place.east, north: place.north, level };
}

/** Connects a finding with its place and its rule. */
export function addFinding(findings: Findings, raw: RawFinding, context: Context): void {
    const spot = spotOf(raw, context);
    const { head, position } = raw;
    if ('nutzung' in head) {
        const radius = position.Umkreis ?? DEFAULT_RADIUS;
        findings.usages.push({ ...spot, usage: head.nutzung, excluded: head.wirkung === 'ist-nicht', radius });
        return;
    }
    if (position.Umkreis !== undefined) throw new Error('bei einer Tätigkeit steht der Umkreis in der Regel');
    const rule = context.rules.find(({ id }) => id === head.taetigkeit);
    if (rule === undefined) throw new Error(`für „${head.taetigkeit}“ fehlt eine Datei in daten/regeln`);
    findings.activities.push({ ...spot, rule });
}

function contradict(a: UsageFinding, b: UsageFinding): boolean {
    if (a.excluded && b.excluded) return false;
    return a.excluded === b.excluded ? a.usage !== b.usage : a.usage === b.usage;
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
