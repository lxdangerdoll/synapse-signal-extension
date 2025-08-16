import { execSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'theme', 'synapse-software', 'dist');
const artifacts = join(root, 'artifacts');
const zip = join(artifacts, 'synapse-software-theme-1.0.0.zip');

if (!existsSync(dist)) {
  console.error('[package-theme] Theme dist not found. Run `npm run theme:build` first.');
  process.exit(1);
}
mkdirSync(artifacts, { recursive: true });

if (process.platform === 'win32') {
  execSync(`powershell -NoLogo -NoProfile -Command "Compress-Archive -Path '${dist}/*' -DestinationPath '${zip}' -Force"`, { stdio: 'inherit' });
} else {
  execSync(`zip -r -9 '${zip}' .`, { stdio: 'inherit', cwd: dist });
}
console.log('[package-theme] Wrote', zip);
