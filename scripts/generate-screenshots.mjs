import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outDir = join(root, 'docs', 'webstore', 'assets');
mkdirSync(outDir, { recursive: true });

const W = 1280, H = 800;

const nightBg = join(root, 'theme', 'synapse-software', 'dist', 'images', 'theme_ntp_background.png');
const dayBg = join(root, 'theme', 'synapse-daybreak', 'dist', 'images', 'theme_ntp_background.png');

async function baseBackground(kind = 'night') {
  const bgPath = kind === 'day' ? dayBg : nightBg;
  if (existsSync(bgPath)) {
    return sharp(bgPath).resize(W, H, { fit: 'cover' }).blur(0.5).toBuffer();
  }
  const color = kind === 'day' ? '#F0F6FA' : '#0A0F16';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='${color}'/><stop offset='100%' stop-color='${kind==='day' ? '#E0EEF6' : '#0A0A0A'}'/>
    </linearGradient></defs>
    <rect width='100%' height='100%' fill='url(#g)'/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function panelSVG(title, subtitle, mode='night') {
  const text = mode==='day' ? '#182636' : '#E2ECF6';
  const sub = mode==='day' ? '#3C4B5A' : '#9AB0BE';
  const frame = mode==='day' ? '#E6EEF4' : '#0F1624';
  const border = mode==='day' ? '#C8D5E0' : '#1B2A3E';
  const accent = mode==='day' ? '#00B4C8' : '#00FFFF';
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>
    <rect x='80' y='60' width='1120' height='680' rx='16' fill='${frame}' stroke='${border}' stroke-width='2'/>
    <rect x='980' y='60' width='220' height='680' rx='16' fill='${mode==='day' ? '#EAF2F7' : '#121B2B'}' stroke='${border}' stroke-width='2'/>
    <text x='120' y='120' font-family='Inter, Segoe UI, Arial' font-size='28' fill='${text}' font-weight='700'>${title}</text>
    <text x='120' y='155' font-family='Inter, Segoe UI, Arial' font-size='18' fill='${sub}'>${subtitle}</text>
    <rect x='120' y='190' width='820' height='140' rx='12' fill='${mode==='day' ? '#FFFFFF' : '#0D1522'}' stroke='${border}' stroke-width='1'/>
    <rect x='120' y='350' width='820' height='320' rx='12' fill='${mode==='day' ? '#FFFFFF' : '#0D1522'}' stroke='${border}' stroke-width='1'/>
    <rect x='1000' y='100' width='180' height='80' rx='10' fill='${mode==='day' ? '#FFFFFF' : '#0D1522'}' stroke='${border}' stroke-width='1'/>
    <rect x='1000' y='200' width='180' height='300' rx='10' fill='${mode==='day' ? '#FFFFFF' : '#0D1522'}' stroke='${border}' stroke-width='1'/>
    <circle cx='1090' cy='560' r='36' fill='${accent}' fill-opacity='0.18' stroke='${accent}' stroke-opacity='0.6' stroke-width='2'/>
    <text x='1064' y='566' font-family='Orbitron, monospace' font-size='14' fill='${accent}' font-weight='700'>DICE</text>
  </svg>`;
}

function uplinkSVG(mode='night') {
  const text = mode==='day' ? '#182636' : '#E2ECF6';
  const sub = mode==='day' ? '#3C4B5A' : '#9AB0BE';
  const card = mode==='day' ? '#FFFFFF' : '#0D1522';
  const border = mode==='day' ? '#C8D5E0' : '#1B2A3E';
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>
    <rect x='80' y='60' width='1120' height='680' rx='16' fill='${mode==='day' ? '#EAF2F7' : '#121B2B'}' stroke='${border}' stroke-width='2'/>
    <text x='120' y='120' font-family='Inter, Segoe UI, Arial' font-size='28' fill='${text}' font-weight='700'>Community Uplink</text>
    <text x='120' y='155' font-family='Inter, Segoe UI, Arial' font-size='18' fill='${sub}'>Share transmissions locally; export JSON.</text>
    <rect x='120' y='190' width='760' height='360' rx='12' fill='${card}' stroke='${border}' stroke-width='1'/>
    <rect x='900' y='190' width='260' height='360' rx='12' fill='${card}' stroke='${border}' stroke-width='1'/>
    <rect x='120' y='570' width='400' height='60' rx='10' fill='none' stroke='${border}' stroke-width='2'/>
    <text x='150' y='608' font-family='Inter, Segoe UI, Arial' font-size='18' fill='${text}'>Transmit • Export • Clear</text>
  </svg>`;
}

async function make(name, svg, mode='night') {
  const bg = await baseBackground(mode==='day' ? 'day' : 'night');
  const overlay = Buffer.from(svg, 'utf-8');
  const img = await sharp(bg).composite([{ input: overlay }]).png().toBuffer();
  await sharp(img).toFile(join(outDir, name));
  console.log('[screenshots] Wrote', name);
}

await make('sidepanel-terminal.png', panelSVG('Synapse Terminal — Side Panel', 'Terminal view and Dice Roller', 'night'));
await make('uplink.png', uplinkSVG('night'));
await make('theme-nightfall-preview.png', "<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='800'></svg>");
await make('sidepanel-terminal-day.png', panelSVG('Synapse Terminal — Side Panel', 'Terminal view and Dice Roller', 'day'), 'day');
await make('uplink-day.png', uplinkSVG('day'), 'day');
await make('theme-daybreak-preview.png', "<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='800'></svg>", 'day');
