// Scans for secrets with gitleaks. A missing binary is an error, never a silent skip.
import { spawnSync } from 'node:child_process';

const args = process.argv.includes('--staged') ? ['git', '--staged'] : ['git'];
const result = spawnSync('gitleaks', [...args, '--redact', '--no-banner', '--log-level=warn'], { stdio: 'inherit' });

if (result.error?.code === 'ENOENT') {
    console.error('gitleaks fehlt. Auf dem Mac: brew install gitleaks');
    process.exit(1);
}
process.exit(result.status ?? 1);
