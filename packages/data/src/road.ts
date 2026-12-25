import matter from 'gray-matter';
import { z } from 'zod';

import { readMentions } from './mention.ts';
import { withPrecision } from './precision.ts';
import { id as idSchema, precisionSchema, roadMentionSchema, text } from './schema.ts';
import { splitSections } from './sections.ts';
import { existenceStatement } from './statement.ts';

import type { Mention } from './mention.ts';
import type { Period } from './period.ts';
import type { Statement } from './statement.ts';

/** A course that is drawn as a file in data/lines, or one that so far is only known from research (ADR 0027). */
const courseSchema = z.union([
    z.strictObject({ line: idSchema }),
    z.strictObject({ name: text, sources: z.array(idSchema).min(1), reason: text }),
]);

const roadHeadSchema = z.strictObject({
    name: text,
    /** From one end to the other. The courses of a stretch exclude each other. */
    stretches: z.array(z.strictObject({ name: text, courses: z.array(courseSchema).min(1) })).min(1),
    precision: precisionSchema,
});

type Stretch = z.infer<typeof roadHeadSchema>['stretches'][number];

/** A road that sources name. Where it ran is a separate question, answered by its lines (ADR 0027). */
export interface Road {
    id: string;
    name: string;
    /** That there was such a road at all, wherever it ran. */
    existence: Statement;
    mentions: Mention[];
    stretches: Stretch[];
}

/** What a line inherits from the road it belongs to. */
export interface RoadOfLine {
    road: Road;
    /** How many courses compete for this stretch, this line included. */
    courses: number;
}

export function parseRoad(
    id: string,
    markdown: string,
    isVerified: (section: string) => boolean,
    period: Period
): Road {
    const { data, content } = matter(markdown);
    const { name, stretches, precision } = roadHeadSchema.parse(data);
    const sections = splitSections(content);
    const mentions = withPrecision(readMentions(sections, isVerified), precision);
    for (const { fields } of sections) roadMentionSchema.parse(fields);
    return { id, name, existence: existenceStatement(mentions, [], period), mentions, stretches };
}

/** Finds the road of every line and collects what does not fit together. */
export function linesOfRoads(
    roads: readonly Road[],
    lineExists: (id: string) => boolean
): { members: Map<string, RoadOfLine>; errors: string[] } {
    const members = new Map<string, RoadOfLine>();
    const errors: string[] = [];
    const stretches = roads.flatMap(road => road.stretches.map(({ courses }) => ({ road, courses })));
    for (const { road, courses } of stretches) {
        for (const course of courses) {
            if (!('line' in course)) continue;
            const { line } = course;
            if (!lineExists(line)) errors.push(`${road.id}: Linie „${line}“ gibt es nicht`);
            if (members.has(line)) errors.push(`${road.id}: Linie „${line}“ gehört schon zu einer Straße`);
            members.set(line, { road, courses: courses.length });
        }
    }
    return { members, errors };
}

/** Every source that a road names, for its mentions and for courses that nobody has drawn yet. */
export const sourcesOfRoad = ({ mentions, stretches }: Road): string[] => [
    ...mentions.map(({ source }) => source),
    ...stretches.flatMap(({ courses }) => courses.flatMap(course => ('line' in course ? [] : course.sources))),
];
