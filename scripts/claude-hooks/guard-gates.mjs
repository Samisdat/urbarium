// PreToolUse hook (Edit|Write|MultiEdit): changing a gate asks Bastian first (ADR 0014).
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';

import { isProtected } from '../gates/config.mjs';

const input = JSON.parse(readFileSync(0, 'utf8'));
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const file = relative(root, input.tool_input?.file_path ?? '');

if (isProtected(file)) {
    const hookSpecificOutput = {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: `${file} gehört zu den Gates (ADR 0014)`,
    };
    process.stdout.write(JSON.stringify({ hookSpecificOutput }));
}
