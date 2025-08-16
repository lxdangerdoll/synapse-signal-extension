import { mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = join(__dirname, '..');

// Resolve a source image for icon generation.
// Priority order:
// 1) CLI/env override: npm run build --icon="C:\\path\\to\\logo.png" OR set ICON_SRC=...
// 2) public/images/synapse-logo.png or .jpg
// 3) legacy project images (fallbacks)
const cliIcon = process.env.ICON_SRC || process.env.npm_config_icon;
const candidates = [
  cliIcon && String(cliIcon),
  join(root, 'public', 'images', 'synapse-logo.png'),
  join(root, 'public', 'images', 'synapse-logo.jpg'),
  join(root, 'public', 'images', 'synapse-software-logo.png'),
  join(root, 'public', 'images', 'logo.png'),
  // Legacy fallbacks kept for backward compatibility
  join(root, '..', 'lxdangerdoll', 'synapse-spark-of-rebellion', 'synapse-sailors-dossier.png'),
  join(root, '..', 'alexaking.xyz main', 'synapse Sailors.png'),
].filter(Boolean);

const src = candidates.find((p) => existsSync(p));

const outDir = join(root, 'public', 'icons');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const sizes = [16, 32, 48, 128];

async function run() {
  try {
    if (!src) throw new Error('No icon source found. Provide --icon or place public/images/synapse-logo.(png|jpg)');
    console.log('[generate-icons] Using source:', src);
    for (const size of sizes) {
      const out = join(outDir, `icon-${size}.png`);
      await sharp(src)
        .resize(size, size, { fit: 'cover' })
        .png({ compressionLevel: 9 })
        .toFile(out);
    }
    console.log('[generate-icons] Wrote icons:', sizes.map((s) => `${s}px`).join(', '));
  } catch (e) {
    console.warn('[generate-icons] Failed to generate icons. Using any existing files.', e.message);
  }
}

run();
