// PostToolUse hook (Edit|Write|MultiEdit): format, then lint the file that was just changed.
// Exit code 2 returns the output to the model while it is still editing.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const file = relative(root, input.tool_input?.file_path ?? '');

if (file.startsWith('..') || !/\.[cm]?[jt]sx?$/.test(file)) process.exit(0);

for (const args of [
    ['oxfmt', file],
    ['oxlint', '--deny-warnings', file],
]) {
    const result = spawnSync('pnpm', ['exec', ...args], { cwd: root, encoding: 'utf8' });
    if (result.status !== 0) {
        process.stderr.write(`${args.join(' ')}:\n${result.stdout}${result.stderr}`);
        process.exit(2);
    }
}
