import { toLines } from './geometry.ts';

import type { Fix, Line } from '@urbarium/data';
import type { Point } from '@urbarium/grid';

export const STEP = '04-baeche';
/** The article about the computed brooks. */
export const METHOD = 'baeche';
/** A correction belongs to the nearest brook, if that is no further away than this. The step is measured with it too. */
const REACH = 100;

const COMPUTED =
    'Lauf aus den heutigen Höhen und den Talböden der Bodenkarte berechnet, noch mit keiner alten Karte verglichen.';
const NAMELESS = 'Der Name ist eine Behelfsbezeichnung.';

export interface Brook {
    id: string;
    name: string;
    ground: string;
    sources: string[];
    /** Undefined as soon as the course comes from a person. */
    method: string | undefined;
    reason: string;
    points: [number, number][];
}

interface Target {
    fix: Fix;
    /** Index of the brook it changes, or -1. */
    brook: number;
}

function targetOf(fix: Fix, brooks: readonly (readonly Point[])[]): Target {
    const [x, y] = fix.at;
    const distances = brooks.map(points => toLines({ x, y }, [points]));
    const nearest = Math.min(...distances);
    return { fix, brook: nearest <= REACH ? distances.indexOf(nearest) : -1 };
}

const rounded = (points: readonly Point[]) =>
    points.map(({ x, y }): [number, number] => [Math.round(x), Math.round(y)]);

function toBrook(points: readonly Point[], fix: Exclude<Fix, { drop: true }> | undefined): Brook {
    const computed = rounded(points);
    const { id, name = 'Bach ohne Namen', nameSource, note, course: drawn } = fix ?? {};
    const course = drawn ?? { ground: 'annahme', sources: ['geobasis-dgm', 'bodenkarte-bk50'], points: computed };
    const sentences = [
        drawn === undefined ? COMPUTED : 'Lauf von Hand berichtigt.',
        note,
        nameSource === undefined ? NAMELESS : undefined,
    ];
    return {
        id: id ?? `bach-${(computed.at(-1) ?? []).join('-')}`,
        name,
        ground: course.ground,
        sources: [...new Set([...course.sources, ...(nameSource === undefined ? [] : [nameSource])])],
        method: drawn === undefined ? METHOD : undefined,
        reason: sentences.filter(sentence => sentence !== undefined).join(' '),
        points: course.points,
    };
}

/** Corrections that carry the name of a line this step did not make. A run would replace what somebody drew by hand. */
export const foreignLines = (lines: readonly Line[], fixes: readonly Fix[]): string[] =>
    fixes
        .filter(({ step }) => step === STEP)
        .filter(fix => {
            const line = lines.find(({ id }) => id === fix.id);
            const isDrawn = 'course' in fix && fix.course !== undefined;
            return line !== undefined && line.course.method !== METHOD && !(line.kind === 'bach' && isDrawn);
        })
        .map(({ id }) => `fixes/${id}.md: lines/${id}.geojson ist von Hand gezeichnet und nicht berechnet`);

/**
 * Puts the corrections on top of a new run. A correction that no longer finds its brook is an error and never left out in
 * silence, and so are two of them for the same brook.
 */
export function applyFixes(
    computed: readonly (readonly Point[])[],
    all: readonly Fix[]
): { brooks: Brook[]; errors: string[] } {
    const targets = all.filter(({ step }) => step === STEP).map(fix => targetOf(fix, computed));
    const errors = targets
        .filter(({ brook }) => brook === -1)
        .map(({ fix }) => `fixes/${fix.id}.md: bei ${fix.at.join(', ')} gibt es keinen berechneten Bach mehr`);
    const brooks = computed.flatMap((points, index) => {
        const fixes = targets.filter(({ brook }) => brook === index).map(({ fix }) => fix);
        if (fixes.length > 1) {
            errors.push(`${fixes.map(({ id }) => `fixes/${id}.md`).join(' und ')} meinen denselben Bach`);
        }
        const [fix] = fixes;
        return fix !== undefined && 'drop' in fix ? [] : [toBrook(points, fix)];
    });
    return { brooks, errors };
}

/** Pairs of numbers and lists of words stay on one line, so a changed bend is one changed line. */
export function toGeoJson({ name, ground, sources, method, reason, points }: Brook): string {
    const feature = {
        type: 'Feature',
        properties: { name, kind: 'bach', ground, sources, method, reason },
        geometry: { type: 'LineString', coordinates: points },
    };
    const text = JSON.stringify(feature, null, 4)
        .replaceAll(/\[\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2]')
        .replaceAll(/\[\s+("[^\]]+")\s+\]/g, (_, words: string) => `[${words.replaceAll(/,\s+/g, ', ')}]`);
    return `${text}\n`;
}
