import { mkdirSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const imagesDir = join(root, 'public', 'images');
const outRoot = join(root, 'theme', 'synapse-software');
const dist = join(outRoot, 'dist');

const iconCandidates = [
  process.env.THEME_LOGO || process.env.npm_config_theme_logo,
  join(imagesDir, 'synapse-logo.png'),
  join(imagesDir, 'synapse-software-logo.png'),
  join(imagesDir, 'logo.png'),
].filter(Boolean);

const src = iconCandidates.find((p) => existsSync(p));
if (!src) {
  console.error('[theme] No logo source found. Place public/images/synapse-software-logo.png or pass --theme-logo=path');
  process.exit(1);
}

// Ensure dirs
if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'images'), { recursive: true });

console.log('[theme] Using logo:', src);

// Create NTP background (3840x2160) with centered logo and soft glow
const W = 3840, H = 2160;
const bgColor = { r: 6, g: 10, b: 16, alpha: 1 }; // deep navy

const base = sharp({ create: { width: W, height: H, channels: 4, background: bgColor } });

// Prepare logo and glow
const targetLogoWidth = Math.round(W * 0.38);
const logo = await sharp(src).resize({ width: targetLogoWidth }).png().toBuffer();
const glow = await sharp(logo).modulate({ brightness: 1, saturation: 2 }).blur(25).toBuffer();

let composite = await base
  .composite([
    { input: glow, gravity: 'center', blend: 'over', opacity: 0.45 },
    { input: logo, gravity: 'center' },
  ])
  .png()
  .toBuffer();

await sharp(composite).toFile(join(dist, 'images', 'theme_ntp_background.png'));

// Frame bar (3000x200)
await sharp({ create: { width: 3000, height: 200, channels: 4, background: { r: 10, g: 16, b: 24, alpha: 1 } } })
  .png()
  .toFile(join(dist, 'images', 'theme_frame.png'));

// Toolbar strip (3000x100)
await sharp({ create: { width: 3000, height: 100, channels: 4, background: { r: 12, g: 22, b: 34, alpha: 1 } } })
  .png()
  .toFile(join(dist, 'images', 'theme_toolbar.png'));

// Manifest (MV3 theme)
const manifest = {
  manifest_version: 3,
  name: 'Synapse Software — Nightfall Theme',
  version: '1.0.0',
  description: 'A sleek dark theme with a cyan starlight accent, featuring the Synapse Software mark.',
  theme: {
    images: {
      theme_frame: 'images/theme_frame.png',
      theme_toolbar: 'images/theme_toolbar.png',
      theme_ntp_background: 'images/theme_ntp_background.png',
    },
    colors: {
      frame: [10, 16, 24],
      toolbar: [12, 22, 34],
      tab_text: [222, 236, 246],
      tab_background_text: [185, 198, 210],
      bookmark_text: [222, 236, 246],
      ntp_background: [6, 10, 16],
      ntp_text: [185, 198, 210],
      button_background: [0, 255, 255],
    },
    properties: {
      ntp_background_alignment: 'center',
      ntp_background_repeat: 'no-repeat',
    },
  },
};

writeFileSync(join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('[theme] Built at', dist);
