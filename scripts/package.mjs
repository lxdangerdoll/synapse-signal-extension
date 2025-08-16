import { execSync } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = join(__dirname, '..');
const distDir = join(root, 'dist');
const artifactsDir = join(root, 'artifacts');

// Read package info without ESM import assertions for compatibility
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const name = (pkg.name || 'synapse-terminal').replace(/[^a-z0-9-]/gi, '-');
const version = pkg.version || '0.0.0';
const zipName = `${name}-${version}.zip`;
const zipPath = join(artifactsDir, zipName);

if (!existsSync(artifactsDir)) {
  mkdirSync(artifactsDir);
}

console.log('Building project...');
execSync('npm run build', { stdio: 'inherit', cwd: root });

if (!existsSync(distDir)) {
  console.error('dist not found after build.');
  process.exit(1);
}

console.log('Packaging dist into', zipPath);
if (process.platform === 'win32') {
  const ps = [
    'powershell',
    '-NoProfile',
    '-ExecutionPolicy',
    'Bypass',
    '-Command',
    `Compress-Archive -Path "*" -DestinationPath "${zipPath}" -Force`
  ].join(' ');
  execSync(ps, { stdio: 'inherit', cwd: distDir });
} else {
  try {
    execSync(`zip -r -9 "${zipPath}" .`, { stdio: 'inherit', cwd: distDir });
  } catch (e) {
    console.warn('zip not available, trying tar.gz');
    const tarPath = zipPath.replace(/\.zip$/, '.tar.gz');
    execSync(`tar -czf "${tarPath}" -C "${distDir}" .`, { stdio: 'inherit' });
    console.log('Packaged at', tarPath);
    process.exit(0);
  }
}

console.log('Packaged at', zipPath);
