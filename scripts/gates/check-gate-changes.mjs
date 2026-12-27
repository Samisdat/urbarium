// CI only: a pull request that changes the gates needs the approval label (ADR 0014).
import { execFileSync } from 'node:child_process';

import { APPROVAL_LABEL, isProtected } from './config.mjs';

const base = process.env.BASE_SHA;
if (!base) throw new Error('BASE_SHA is not set');

const labels = JSON.parse(process.env.PR_LABELS || '[]');
const changed = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' })
    .split('\n')
    .filter(isProtected);

if (changed.length > 0 && !labels.includes(APPROVAL_LABEL)) {
    console.error(`Dieser PR ändert die Gates. Freigabe über das Label „${APPROVAL_LABEL}“:\n${changed.join('\n')}`);
    process.exit(1);
}
