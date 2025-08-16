import { mkdirSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const imagesDir = join(root, 'public', 'images');
const outRoot = join(root, 'theme', 'synapse-daybreak');
const dist = join(outRoot, 'dist');

const candidates = [
  process.env.THEME_LOGO || process.env.npm_config_theme_logo,
  join(imagesDir, 'synapse-logo.png'),
  join(imagesDir, 'synapse-software-logo.png'),
  join(imagesDir, 'logo.png'),
].filter(Boolean);

const src = candidates.find((p) => existsSync(p));
if (!src) { console.error('[theme:daybreak] No logo source found.'); process.exit(1); }

if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'images'), { recursive: true });

console.log('[theme:daybreak] Using logo:', src);

const W = 3840, H = 2160;
const bg = { r: 240, g: 246, b: 250, alpha: 1 }; // soft light

const base = sharp({ create: { width: W, height: H, channels: 4, background: bg } });
const targetLogoWidth = Math.round(W * 0.36);
const logo = await sharp(src).resize({ width: targetLogoWidth }).png().toBuffer();
const glow = await sharp(logo).modulate({ brightness: 1.2, saturation: 1.5 }).blur(35).toBuffer();

let composite = await base
  .composite([
    { input: glow, gravity: 'center', blend: 'over', opacity: 0.25 },
    { input: logo, gravity: 'center' },
  ])
  .png()
  .toBuffer();

await sharp(composite).toFile(join(dist, 'images', 'theme_ntp_background.png'));
await sharp({ create: { width: 3000, height: 200, channels: 4, background: { r: 230, g: 238, b: 244, alpha: 1 } } })
  .png().toFile(join(dist, 'images', 'theme_frame.png'));
await sharp({ create: { width: 3000, height: 100, channels: 4, background: { r: 220, g: 232, b: 240, alpha: 1 } } })
  .png().toFile(join(dist, 'images', 'theme_toolbar.png'));

const manifest = {
  manifest_version: 3,
  name: 'Synapse Software — Daybreak Theme',
  version: '1.0.0',
  description: 'A bright, clean theme with cyan accents and the Synapse Software mark.',
  theme: {
    images: {
      theme_frame: 'images/theme_frame.png',
      theme_toolbar: 'images/theme_toolbar.png',
      theme_ntp_background: 'images/theme_ntp_background.png',
    },
    colors: {
      frame: [230, 238, 244],
      toolbar: [220, 232, 240],
      tab_text: [24, 38, 54],
      tab_background_text: [60, 75, 90],
      bookmark_text: [24, 38, 54],
      ntp_background: [240, 246, 250],
      ntp_text: [24, 38, 54],
      button_background: [0, 180, 200],
    },
    properties: {
      ntp_background_alignment: 'center',
      ntp_background_repeat: 'no-repeat',
    },
  },
};

writeFileSync(join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('[theme:daybreak] Built at', dist);
