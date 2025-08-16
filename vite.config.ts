import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

function copyPortraitsPlugin() {
  return {
    name: 'copy-portraits',
    buildStart() {
      try {
        const sourceDir = resolve(
          __dirname,
          '..',
          'project-keystone',
          'client',
          'public',
          'api',
          'characters',
          'images'
        );
        const targetDir = resolve(__dirname, 'public', 'images');
        if (!fs.existsSync(sourceDir)) return;
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
        const files = fs
          .readdirSync(sourceDir)
          .filter((f) => /\.(png|jpg|jpeg|gif|webp)$/i.test(f));
        for (const f of files) {
          fs.copyFileSync(resolve(sourceDir, f), resolve(targetDir, f));
        }
        // eslint-disable-next-line no-console
        console.log(`[copy-portraits] Copied ${files.length} image(s) from Project Keystone`);
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('[copy-portraits] Skipped copying portraits:', e);
      }
    },
  } as const;
}

function copySailorsImagePlugin() {
  return {
    name: 'copy-sailors-image',
    buildStart() {
      try {
        const candidates = [
          resolve(__dirname, '..', 'Spark Of Rebellion 1.0', 'synapse Sailors.png'),
          resolve(__dirname, '..', 'alexaking.xyz main', 'synapse Sailors.png'),
        ];
        const source = candidates.find((p) => fs.existsSync(p));
        if (!source) return;
        const targetDir = resolve(__dirname, 'public', 'images');
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
        fs.copyFileSync(source, resolve(targetDir, 'sailors.png'));
        // eslint-disable-next-line no-console
        console.log('[copy-sailors-image] Copied sailors.png');
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('[copy-sailors-image] Skipped copying Sailors image:', e);
      }
    },
  } as const;
}


export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/pages/popup/main.tsx'),
        background: resolve(__dirname, 'src/background/background.ts'),
        uplink: resolve(__dirname, 'src/pages/uplink/uplink.ts'),
  sidepanel: resolve(__dirname, 'src/pages/sidepanel/main.tsx'),
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === 'background') return 'background.js';
          return 'assets/[name].js';
        },
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
  plugins: [copyPortraitsPlugin(), copySailorsImagePlugin()],
});
