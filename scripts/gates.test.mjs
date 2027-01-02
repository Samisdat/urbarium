import assert from 'node:assert/strict';
import { test } from 'node:test';

import { check } from './claude-hooks/guard-commands.mjs';
import { findLosses, judge } from './gates/check-statements.mjs';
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

const PLACE = `---
name: Beispiel
kind: hof
dues:
  '1182':
    - { good: geld, amount: 14, unit: pfennig }
---

# Beispiel

## Lage

- east: 1

## Nennung 1182

- source: beispiel
- page: 12

Der Hof zahlt 14 Pfennige.
`;
const lossesAfter = change => findLosses('data/places/beispiel.md', PLACE, change(PLACE));

test('what a source says may grow, and what we assume may change', () => {
    for (const change of [
        text => `${text}\n## Nennung 1298\n\n- source: neu\n- page: 3\n\nEine neue Quelle.\n`,
        text => text.replace('- east: 1', '- east: 2').replace('kind: hof', 'kind: weiler'),
        text => text.replace('unit: pfennig }', 'unit: pfennig }\n    - { good: huhn, amount: 2 }'),
        text => text.replace('14 Pfennige.', '14 Pfennige.  '),
    ])
        assert.deepEqual(lossesAfter(change), []);
});

test('a changed or deleted statement is found', () => {
    assert.deepEqual(
        lossesAfter(text => text.replace('14 Pfennige', '12 Pfennige')),
        ['Nennung 1182']
    );
    assert.deepEqual(
        lossesAfter(text => text.replace('page: 12', 'page: 13')),
        ['Nennung 1182']
    );
    assert.deepEqual(
        lossesAfter(text => text.replace('amount: 14', 'amount: 12')),
        ['dues: 1182']
    );
    assert.deepEqual(
        lossesAfter(() => undefined),
        ['Nennung 1182', 'dues']
    );
});

test('a house in town, a relative and a trade count as statements too', () => {
    const house = '---\nname: V\n---\n\n## Zum Hecht, Nennung 1312\n\nA.\n';
    assert.deepEqual(findLosses('data/houses/v.md', house, house.replace('A.', 'B.')), ['Zum Hecht, Nennung 1312']);
    const person = '---\nname: A\n---\n\n## Verwandt mit Berta\n\nA.\n';
    assert.deepEqual(findLosses('data/people/a.md', person, '---\nname: A\n---\n'), ['Verwandt mit Berta']);
    const trade = '---\ngoods: [Wolle, Tuch]\n---\n';
    assert.deepEqual(findLosses('data/trade/t.md', trade, trade.replace('Tuch', 'Tuch, Salz')), []);
    assert.deepEqual(findLosses('data/trade/t.md', trade, trade.replace(', Tuch', '')), ['goods']);
});

test('a misreading needs the label and a reason for its file', () => {
    const changes = [{ file: 'data/places/beispiel.md', losses: ['Nennung 1182'] }];
    const body = 'Text davor\n\n- Lesefehler places/beispiel: Im Druck steht XIIII.';
    assert.deepEqual(judge(changes, { labels: ['lesefehler'], body }), []);
    assert.equal(judge(changes, { labels: [], body }).length, 1);
    assert.equal(judge(changes, { labels: ['lesefehler'], body: '' }).length, 1);
    assert.equal(
        judge(changes, { labels: ['lesefehler'], body: 'Lesefehler places/beispiel:\nNächste Zeile' }).length,
        1
    );
    assert.equal(judge(changes, { labels: ['lesefehler'], body: 'Lesefehler places/anderer: Grund' }).length, 1);
    assert.deepEqual(judge([{ file: 'data/places/beispiel.md', losses: [] }], { labels: [], body: '' }), []);
});
