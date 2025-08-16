# Code Review Guide — Synapse Terminal

Date: 2025-08-16

## Scope
This guide helps reviewers focus on correctness, MV3 compliance, UX reliability, and release readiness. It’s tuned for this extension’s stack (Vite + TS + React + MV3).

## What to check

1) Manifest and permissions
- `public/manifest.json` has only required permissions: `storage`, `alarms`, `notifications`, `sidePanel`.
- `side_panel.default_path` set; icons map to `public/icons/icon-*.png`.

2) CSP/MV3 compliance
- No inline scripts. All HTML pages (`popup.html`, `sidepanel.html`, `uplink.html`) load bundled module scripts.
- Background is a service worker (`src/background/background.ts`).

3) Side panel open flow
- Popup and Uplink use robust open helpers: try `chrome.sidePanel.open`, fallback to background message `{ type: 'open-sidepanel' }`, last resort navigate to `sidepanel.html`.

4) Uplink
- Local-only storage; export/clear are functional; sends `uplink:new-packet` to set badge.
- Close button wired via code (no inline script).

5) Icons and branding
- `scripts/generate-icons.mjs` logs the source and writes 16/32/48/128 PNGs to `public/icons/`.
- Source lookup order supports `ICON_SRC` or images under `public/images/`.

6) Build artifacts
- `npm run build` produces `dist/` with `background.js`, `assets/*`, `popup.html`, `sidepanel.html`, `uplink.html`, and `api/docs` content.

7) Docs
- `public/api/docs/*` load without external network requirements and render legibly in dark mode.

## Quick review routine

- Install/build: `npm ci && npm run build`
- Load `dist/` as unpacked in Chrome; smoke test:
  - Popup tabs render; “Open Sidebar” opens panel.
  - Side panel shows terminal + Dice Roller.
  - Uplink page can send, export, clear, and Close navigates back/open.
  - Badge dot appears on transmit, then clears.

## Release checklist (short)

- [ ] Version: `package.json` and `manifest.json` synced (`scripts/sync-version.mjs`).
- [ ] Icons regenerated successfully during build.
- [ ] No console errors (popup, sidepanel, uplink, background).
- [ ] ZIP `dist/` (no source maps if desired) for Web Store.
- [ ] Update store listing notes: privacy (local-only) and support contact.

## Notes for future reviews
- If we add a backend, re-audit permissions and privacy text.
- Add CI lint/tests as gates before publish.
