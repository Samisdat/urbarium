import assert from 'node:assert/strict';
import { test } from 'node:test';

import { check } from './claude-hooks/guard-commands.mjs';
import { findSuppressions } from './gates/check-suppressions.mjs';
import { isProtected } from './gates/config.mjs';

test('commands that bypass the gates are denied', () => {
    for (const command of [
        'git commit --no-verify -m x',
        'git push --no-verify',
        'git commit -nm x',
        'git -C . commit -n',
        'LEFTHOOK=0 git commit -m x',
        'pnpm exec lefthook uninstall',
        'git config core.hooksPath /dev/null',
        'gh pr merge 3 --squash',
    ])
        assert.notDeepEqual(check(command), [], command);
});

test('ordinary commands pass', () => {
    for (const command of [
        'git commit -m "Hinweis zu --no-verify ergänzen"',
        'git commit -am x',
        'git log -n 3',
        'git push -u origin feature/x',
        'gh pr create --base main',
    ])
        assert.deepEqual(check(command), [], command);
});

test('switched-off checks are found', () => {
    for (const line of ['// oxlint-disable-next-line', '// @ts-ignore', 'it.skip("x")', 'test.only("x")'])
        assert.equal(findSuppressions('a.ts', line).length, 1, line);
    assert.deepEqual(findSuppressions('a.ts', 'items.skip(3)'), []);
});

test('gate files are protected, ordinary code is not', () => {
    for (const file of [
        'lefthook.yml',
        'scripts/gates/config.mjs',
        '.github/workflows/ci.yml',
        'packages/data/tsconfig.json',
    ])
        assert.ok(isProtected(file), file);
    for (const file of ['packages/data/src/level.ts', 'data/places/hof-duessel.md', 'packages/data/package.json'])
        assert.ok(!isProtected(file), file);
});
