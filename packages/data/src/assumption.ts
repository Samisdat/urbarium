import { unknownMethods } from './method.ts';

import type { Rule } from './finding.ts';
import type { Line } from './load.ts';
import type { Method } from './method.ts';
import type { Period } from './period.ts';
import type { Place } from './place.ts';

/** Every assumption names an article that explains it (ADR 0031). */
export const assumptionErrors = (
    period: Period,
    places: readonly Place[],
    rules: readonly Rule[],
    lines: readonly Line[],
    methods: readonly Method[]
) =>
    unknownMethods(
        [
            { id: `periods/${period.year}`, method: period.method },
            ...places.map(({ id, residents }) => ({ id: `places/${id}`, method: residents?.statement.method })),
            ...rules.map(({ id, method }) => ({ id: `rules/${id}`, method })),
            ...lines.map(({ id, course }) => ({ id: `lines/${id}`, method: course.method })),
        ],
        methods
    );
