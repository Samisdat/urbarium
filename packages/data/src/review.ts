import { existsSync, readFileSync } from 'node:fs';

import { blake3 } from '@noble/hashes/blake3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { z } from 'zod';

/** Says whether a human accepted this section of this file, for example "places/hof-duessel.md". */
export type IsVerified = (file: string, section: string) => boolean;

const time = { at: z.number(), wall_at: z.number().nullish() };

/** The two events of the solarsteinn log that decide about a verdict. All others, like "Seen", are skipped. */
const eventSchema = z.object({
    Verdict: z
        .object({
            chunk: z.string(),
            verdict: z.enum(['hold', 'sight', 'turn']),
            /** An agent, or "Human" without a name in old logs. */
            actor: z.union([z.string(), z.record(z.string(), z.unknown())]),
            via: z.string().nullish(),
            ...time,
        })
        .optional(),
    Undo: z.object({ chunk: z.string(), ...time }).optional(),
});

type Verdict = NonNullable<z.infer<typeof eventSchema>['Verdict']>;

/**
 * The id solarsteinn gives a section with `--chunk heading:2`: a hash of the path in the repository and the text
 * (its ADR-0033). If both ever differ, a verdict is not found and the section counts as unverified.
 */
export function chunkId(path: string, section: string): string {
    const body = section
        .split('\n')
        .map(line => line.trimEnd())
        .join('\n')
        .replaceAll(/^\n+|\n+$/g, '');
    return bytesToHex(blake3(utf8ToBytes(`file\0${path}\0body\0${body}`)));
}

/** Only a person in a session counts. On the command line anybody can claim to be that person, an agent too. */
const isAccepted = ({ verdict, actor, via }: Verdict) =>
    verdict === 'hold' &&
    (typeof actor === 'string' ? actor === 'Human' : 'Human' in actor) &&
    (via ?? 'session') === 'session';

/** Replays the log like solarsteinn does: in order of time, doubled lines count once, an undo takes back the last verdict. */
export function acceptedChunks(log: string): Set<string> {
    const events = [...new Set(log.split('\n').filter(line => line.trim() !== ''))]
        .map(line => eventSchema.parse(JSON.parse(line)))
        .flatMap(({ Verdict, Undo }) => {
            const event = Verdict ?? Undo;
            return event === undefined
                ? []
                : [{ chunk: event.chunk, at: event.at, wallAt: event.wall_at ?? 0, Verdict }];
        })
        .sort((a, b) => a.wallAt - b.wallAt || a.at - b.at);

    const verdicts = new Map<string, Verdict[]>();
    for (const { chunk, Verdict } of events) {
        const stack = verdicts.get(chunk) ?? [];
        if (Verdict === undefined) stack.pop();
        else stack.push(Verdict);
        verdicts.set(chunk, stack);
    }
    return new Set(
        [...verdicts].flatMap(([chunk, stack]) => {
            const current = stack.at(-1);
            return current !== undefined && isAccepted(current) ? [chunk] : [];
        })
    );
}

/** Reads the checked in log. Without one nothing is verified yet. */
export function readReview(logFile: string): IsVerified {
    if (!existsSync(logFile)) return () => false;
    const accepted = acceptedChunks(readFileSync(logFile, 'utf8'));
    return (file, section) => accepted.has(chunkId(`data/${file}`, section));
}
