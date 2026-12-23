// Fails when code switches a check off instead of fixing the problem (ADR 0014).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SUPPRESSIONS = [
    [/(?:oxlint|eslint|stylelint)-disable/, 'lint rule switched off'],
    [/@ts-(?:ignore|nocheck|expect-error)/, 'type check switched off'],
    [/\b(?:describe|it|test)\.(?:skip|only|todo|fixme|fails|skipIf|runIf)\b/, 'test skipped or isolated'],
    [/\.disableRules\(/, 'accessibility rule switched off'],
];

/** Returns one message per suppressed check in `text`. */
export const findSuppressions = (file, text) =>
    text
        .split('\n')
        .flatMap((line, index) =>
            SUPPRESSIONS.filter(([pattern]) => pattern.test(line)).map(([, reason]) => `${file}:${index + 1} ${reason}`)
        );

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', 'packages'], {
        encoding: 'utf8',
    })
        .split('\0')
        .filter(file => /\.(?:[cm]?[jt]sx?|css)$/.test(file) && !file.includes('/generated/'));
    const found = files.flatMap(file => findSuppressions(file, readFileSync(file, 'utf8')));
    for (const message of found) console.error(message);
    if (found.length > 0) process.exit(1);
}
