import matter from 'gray-matter';
import { z } from 'zod';

import { armsSchema } from './lord.ts';
import { readMentions } from './mention.ts';
import { withPrecision } from './precision.ts';
import { precisionSchema } from './schema.ts';
import { splitSections } from './sections.ts';
import { groundStatement, yearStatement } from './statement.ts';
import { id as idSchema, text } from './words.ts';

import type { Arms } from './lord.ts';
import type { Mention } from './mention.ts';
import type { Section } from './sections.ts';
import type { Statement } from './statement.ts';

/** What a source says about somebody and a place. A name alone never proves a seat (ADR 0030). */
export const TIES = ['sitz', 'besitz', 'amt', 'herkunft'] as const;
export type Tie = (typeof TIES)[number];

const RANKS = ['ritter', 'knappe', 'edelherr', 'graf', 'buerger'] as const;

const common = {
    source: idSchema,
    page: text,
    link: z.url().optional(),
    place: idSchema.optional(),
    relation: z.enum(TIES).optional(),
};
const together = ({ place, relation }: { place?: string | undefined; relation?: Tie | undefined }) =>
    (place === undefined) === (relation === undefined);
const TOGETHER = '„place“ und „relation“ gehören zusammen';

/** An office belongs to a person, never to a family. */
const familyMentionSchema = z
    .strictObject({ ...common, relation: common.relation.unwrap().exclude(['amt']).optional() })
    .refine(together, TOGETHER);
const personMentionSchema = z
    .strictObject({
        ...common,
        namedAs: text.optional(),
        rank: z.enum(RANKS).optional(),
        office: text.optional(),
    })
    .refine(together, TOGETHER);

/** Who the other one is, seen from the person whose file it is. The build adds the way back (ADR 0030). */
const kinSchema = z.strictObject({
    person: idSchema,
    relation: z.enum(['elternteil', 'geschwister', 'ehe', 'schwiegerelternteil', 'onkel-tante']),
    ground: z.enum(['genannt', 'erschlossen']),
    source: idSchema,
    page: text,
    link: z.url().optional(),
});

const mentionTitle = z.string().regex(/^(?:um )?\d+$/);

const personHeadSchema = z.strictObject({
    name: text,
    /** Only needed for the words, like "Schwiegersohn" or "Schwiegertochter". */
    sex: z.enum(['mann', 'frau']),
    aliases: z.array(text).default([]),
    statements: z
        .strictObject({
            family: z
                .strictObject({
                    id: idSchema,
                    ground: z.enum(['genannt', 'erschlossen']),
                    sources: z.array(idSchema).min(1),
                })
                .optional(),
            /** Mentions that only research ties to this person. */
            identity: z.strictObject({ indirect: z.array(mentionTitle).min(1) }).optional(),
        })
        .default({}),
    precision: precisionSchema,
});

const familyHeadSchema = z.strictObject({
    name: text,
    aliases: z.array(text).default([]),
    /** The family this one split off from. */
    branchOf: idSchema.optional(),
    arms: armsSchema.optional(),
    precision: precisionSchema,
});

/** A mention together with what it says about the person in that year. */
export interface PersonMention extends Mention {
    place: string | undefined;
    relation: Tie | undefined;
    namedAs: string | undefined;
    rank: (typeof RANKS)[number] | undefined;
    office: string | undefined;
    certainty: Statement;
}

/** A tie of blood or marriage as it stands in the file. */
interface NotedKin {
    person: string;
    relation: z.infer<typeof kinSchema>['relation'];
    statement: Statement;
    text: string;
}

export interface NotedPerson {
    id: string;
    name: string;
    sex: 'mann' | 'frau';
    aliases: string[];
    family: { id: string; statement: Statement } | undefined;
    mentions: PersonMention[];
    kin: NotedKin[];
}

export interface Family {
    id: string;
    name: string;
    aliases: string[];
    branchOf: string | undefined;
    arms: Arms | undefined;
    mentions: PersonMention[];
}

const KIN_TITLE = /^Verwandt mit .+$/;
/** The fields that only people have are checked apart, everything else is a mention like any other. */
const asMention = ({ fields, ...section }: Section): Section => {
    const { source, page, link } = fields;
    return {
        ...section,
        fields: Object.fromEntries(
            Object.entries({ source, page, link }).filter((entry): entry is [string, string] => entry[1] !== undefined)
        ),
    };
};

function readPersonMentions(
    sections: readonly Section[],
    isVerified: (section: string) => boolean,
    precision: z.infer<typeof precisionSchema>,
    schema: typeof personMentionSchema | typeof familyMentionSchema,
    indirect: readonly string[]
): PersonMention[] {
    const mentions = withPrecision(readMentions(sections.map(asMention), isVerified), precision);
    const missing = indirect.find(title => !mentions.some(mention => mention.title === title));
    if (missing !== undefined) throw new Error(`identity: die Nennung ${missing} gibt es nicht`);
    return mentions.map((mention, index) => {
        const fields: Partial<z.infer<typeof personMentionSchema>> = schema.parse(sections[index]?.fields);
        return {
            ...mention,
            place: fields.place,
            relation: fields.relation,
            namedAs: fields.namedAs,
            rank: fields.rank,
            office: fields.office,
            certainty: yearStatement(mention, indirect.includes(mention.title)),
        };
    });
}

function toKin({ fields, prose, title, text: whole }: Section, isVerified: (section: string) => boolean): NotedKin {
    const { person, relation, ground, source, link } = kinSchema.parse(fields);
    if (prose === '') throw new Error(`„${title}“ sagt nichts aus`);
    const statement = groundStatement(ground, [source], isVerified(whole));
    return {
        person,
        relation,
        text: prose,
        statement: { ...statement, references: [{ source, mention: undefined, link }] },
    };
}

export function parsePerson(id: string, markdown: string, isVerified: (section: string) => boolean): NotedPerson {
    const { data, content } = matter(markdown);
    const { name, sex, aliases, statements, precision } = personHeadSchema.parse(data);
    const sections = splitSections(content);
    const { family, identity } = statements;
    const mentions = readPersonMentions(
        sections.filter(({ title }) => !KIN_TITLE.test(title)),
        isVerified,
        precision,
        personMentionSchema,
        identity?.indirect ?? []
    );
    return {
        id,
        name,
        sex,
        aliases,
        // Nobody can judge the head of a file in solarsteinn, so it never counts as checked (ADR 0010).
        family: family && { id: family.id, statement: groundStatement(family.ground, family.sources, false) },
        mentions,
        kin: sections.filter(({ title }) => KIN_TITLE.test(title)).map(section => toKin(section, isVerified)),
    };
}

export function parseFamily(id: string, markdown: string, isVerified: (section: string) => boolean): Family {
    const { data, content } = matter(markdown);
    const { name, aliases, branchOf, arms, precision } = familyHeadSchema.parse(data);
    const mentions = readPersonMentions(splitSections(content), isVerified, precision, familyMentionSchema, []);
    return { id, name, aliases, branchOf, arms, mentions };
}
