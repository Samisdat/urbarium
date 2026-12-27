// Stop hook: the agent may not finish while the fast gate or a test is red.
// stop_hook_active is set when it continues because of this hook, which prevents an endless loop.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
if (input.stop_hook_active) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
for (const script of ['gate:fast', 'test', 'check:data']) {
    const result = spawnSync('pnpm', [script], { cwd: root, encoding: 'utf8' });
    if (result.status !== 0) {
        process.stderr.write(`pnpm ${script}:\n${result.stdout}${result.stderr}`);
        process.exit(2);
    }
}
