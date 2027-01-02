// CI only: what a source says may grow, but not change. A misreading needs the approval label and a reason (ADR 0054).
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { MISREADING_LABEL } from './config.mjs';

// The parser of the data package, so the gate reads a file as the build does.
const matter = createRequire(new URL('../../packages/data/package.json', import.meta.url))('gray-matter');

/** What the head of a file says for a source. Everything else there is ours, like `statements` and `precision`. */
const HEAD_FIELDS = {
    places: ['dues', 'services'],
    findings: [],
    people: [],
    families: [],
    roads: [],
    trade: ['kind', 'merchants', 'goods', 'seenAt', 'direction'],
    houses: ['place', 'landmarks', 'houses'],
};
const STATEMENT = /(?:^|, )Nennung |^Verwandt mit /;
const FILE = new RegExp(`^data/((?:${Object.keys(HEAD_FIELDS).join('|')})/[^/]+)\\.md$`);

const isRecord = value => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Paths below which something is gone or different. New keys and new entries of a list are fine. */
function lossesIn(before, after, path) {
    if (before === undefined || isDeepStrictEqual(before, after)) return [];
    if (isRecord(before) && isRecord(after)) {
        return Object.keys(before).flatMap(key => lossesIn(before[key], after[key], `${path}: ${key}`));
    }
    if (Array.isArray(before) && Array.isArray(after)) {
        const left = [...after];
        const isKept = entry => {
            const index = left.findIndex(other => isDeepStrictEqual(entry, other));
            if (index >= 0) left.splice(index, 1);
            return index >= 0;
        };
        return before.every(isKept) ? [] : [path];
    }
    return [path];
}

/** Sections about a source, without spaces at the end of a line, as solarsteinn reads them. */
const statementsOf = content =>
    content
        .split(/^## /m)
        .slice(1)
        .map(block =>
            block
                .split('\n')
                .map(line => line.trimEnd())
                .join('\n')
                .trim()
        )
        .map(text => ({ title: text.split('\n', 1)[0], text }))
        .filter(({ title }) => STATEMENT.test(title));

/** What one file no longer says as before. `after` is undefined if the file is gone. */
export function findLosses(file, before, after) {
    const folder = FILE.exec(file)?.[1].split('/')[0];
    if (folder === undefined) return [];
    // The empty options keep gray-matter from sharing its cache between both versions.
    const [old, current] = [matter(before, {}), matter(after ?? '', {})];
    const kept = new Set(statementsOf(current.content).map(({ text }) => text));
    return [
        ...statementsOf(old.content)
            .filter(({ text }) => !kept.has(text))
            .map(({ title }) => title),
        ...HEAD_FIELDS[folder].flatMap(field => lossesIn(old.data[field], current.data[field], field)),
    ];
}

/** Files with a reason in the description of the PR: "Lesefehler places/beispiel: Im Druck steht XIIII, nicht XIII." */
export const reasonedFiles = body =>
    new Set(
        [...body.matchAll(/^[-*\s]*Lesefehler `?(?:data\/)?([a-z]+\/[^\s:`]+?)(?:\.md)?`?:[ \t]*\S/gm)].map(
            ([, file]) => file
        )
    );

/** Messages for everything that is not approved. */
export function judge(changes, { labels, body }) {
    const isApproved = labels.includes(MISREADING_LABEL);
    const reasoned = reasonedFiles(body);
    return changes
        .filter(({ losses }) => losses.length > 0)
        .flatMap(({ file, losses }) => {
            const name = FILE.exec(file)?.[1] ?? file;
            const missing = [
                ...(isApproved ? [] : [`das Label „${MISREADING_LABEL}“`]),
                ...(reasoned.has(name) ? [] : [`eine Zeile „Lesefehler ${name}: Grund“ in der Beschreibung`]),
            ];
            return missing.length === 0 ? [] : [`${name}: ${losses.join(', ')}\n  Es fehlt ${missing.join(' und ')}.`];
        });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const base = process.env.BASE_SHA;
    if (!base) throw new Error('BASE_SHA is not set');
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 2 ** 28 });
    const start = git('merge-base', base, 'HEAD').trim();
    // Without renames a moved file counts as gone: its name says which place the source speaks of.
    const changes = git('diff', '--name-status', '--no-renames', '--diff-filter=MD', '-z', start, 'HEAD', '--', 'data')
        .split('\0')
        .flatMap((status, index, all) => (index % 2 === 0 && all[index + 1] ? [{ status, file: all[index + 1] }] : []))
        .filter(({ file }) => FILE.test(file))
        .map(({ status, file }) => ({
            file,
            losses: findLosses(
                file,
                git('show', `${start}:${file}`),
                status === 'D' ? undefined : git('show', `HEAD:${file}`)
            ),
        }));
    const errors = judge(changes, {
        labels: JSON.parse(process.env.PR_LABELS || '[]'),
        body: process.env.PR_BODY ?? '',
    });
    if (errors.length > 0) {
        console.error(
            `Dieser PR ändert oder löscht, was eine Quelle sagt (ADR 0054). Neues gehört in eine neue Nennung, erlaubt ist nur ein Lesefehler:\n\n${errors.join('\n')}`
        );
        process.exit(1);
    }
    process.stdout.write(`${changes.length} Dateien mit Aussagen geändert, nichts ohne Freigabe verloren\n`);
}
