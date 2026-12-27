// PreToolUse hook (Bash): no command may bypass the git hooks or merge a pull request.
// Exit code 2 denies the call and tells the model why.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const RULES = [
    [/--no-verify\b/, 'die Git-Hooks nicht mit --no-verify überspringen'],
    [/\bgit\b[^\n;&|]*\scommit\b[^\n;&|]*\s-[a-zA-Z]*n[a-zA-Z]*(?=\s|$)/, 'git commit -n überspringt die Git-Hooks'],
    [/\bLEFTHOOK(?:_EXCLUDE)?=/, 'lefthook nicht über Umgebungsvariablen abschalten'],
    [/\blefthook\s+uninstall\b/, 'lefthook nicht deinstallieren'],
    [/core\.hooksPath/, 'core.hooksPath nicht ändern'],
    [/\bgh\s+pr\s+merge\b/, 'Pull Requests merged Bastian'],
];

/** Drops quoted text, so a commit message may mention a forbidden flag. */
const withoutQuotes = command => command.replaceAll(/'[^']*'|"(?:\\.|[^"\\])*"/g, '""');

export const check = command =>
    RULES.filter(([pattern]) => pattern.test(withoutQuotes(command))).map(([, message]) => message);

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const found = check(input.tool_input?.command ?? '');
    if (found.length > 0) {
        console.error(`Abgelehnt (ADR 0014): ${found.join('; ')}`);
        process.exit(2);
    }
}
