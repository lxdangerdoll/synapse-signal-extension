# Synapse Terminal — Chrome Extension

Mini bridge console for Synapse Comics. Lives in your Chrome toolbar and delivers a Live Signal Feed, Deep Archive, Crew Roster, and a Community Uplink page.

## Current features (Phase 1)

- Popup
  - Signal Feed: shows current chapter and community choices (sample data)
  - Deep Archive: search characters with lazy-loaded portraits
  - Crew Roster: compact cards with trust % and portraits
  - Uplink tab: opens Community Uplink in a new tab
- Community Uplink page (`/uplink.html`)
  - Submit transmissions (stored locally via localStorage)
  - Recent Packets list; Export JSON; Clear
  - Sends a message to trigger a temporary toolbar badge •
- Background service worker
  - Handles badge signals and a light ping (placeholder)
- Build plugin copies portraits from Project Keystone
  - Copies images from `../project-keystone/client/public/api/characters/images` → `public/images`

## Quickstart (Windows cmd.exe)

1. Install and build

   npm install
   npm run build

2. Load in Chrome

- Open `chrome://extensions`
- Enable Developer Mode
- Click “Load unpacked” → select the `dist` folder

## Project structure

```
public/
   manifest.json        # MV3 manifest
   popup.html           # Popup container (loads built popup.js/popup.css)
   uplink.html          # Community Uplink (loads built assets/uplink.js)
   api/                 # Sample data (story + characters)
   images/              # Portraits (copied at build)
src/
   background/          # Service worker (badge + pings)
   pages/
      popup/             # React popup
      uplink/            # Uplink script
vite.config.ts         # Multi-entry build + portraits copy plugin
```

## Notes & troubleshooting

- Content Security Policy
  - MV3 blocks inline scripts; the Uplink page uses an external module (`assets/uplink.js`). If you see CSP errors, ensure you reloaded the extension after `npm run build`.
- Portraits not showing
  - The copy plugin runs at build. If `project-keystone` isn’t present next to this folder, portraits are skipped. You can drop images directly into `public/images` as a fallback.
- Notifications
  - We set a short-lived badge dot • on new uplink submissions. Full notification UX can be added later if desired.

## Roadmap (proposed)

- Embed Uplink as an in-popup tab (no new tab)
- Connect to shared backend (with offline cache/fallback)
- Add tests and linting in CI; package a signed Web Store build

## DevOps memo

See `docs/DEVOPS_MEMO.md` for CI/CD, packaging, and security notes plus questions for feedback.

## Code review

See `docs/CODE_REVIEW.md` for what to verify before approving a change and a short release checklist.

## Changelog (recent)

- inertial kermit (2025-08-16)
  - Uplink Close handler moved into bundled code (CSP-safe) with side panel open fallbacks.
  - Seeded docs: Lore Guide, Developer Roster, Forgotten Library hub (internal links).
  - Icon pipeline now detects `public/images/synapse-software-logo.png` and logs source; icons regenerated at build.

## License

Copyright © Synapse Comics. All rights reserved.
