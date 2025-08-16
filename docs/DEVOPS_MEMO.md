# DevOps Memorandum — Synapse Terminal (Chrome Extension)

Date: 2025-08-16
Owner: Synapse Comics — Engineering

## Purpose

This memo shares current build/setup for the Synapse Terminal extension and requests DevOps feedback on CI/CD, packaging, signing, and release workflows.

## Current state

- Build: Vite multi-entry outputs to `dist/`
  - Entries: `popup` (React), `background` (service worker), `uplink` (standalone page script)
  - Public assets (manifest, popup.html, uplink.html) copied as-is
- Language/tooling: TypeScript + React + Vite (no ESLint/Prettier yet)
- MV3 compliant: no inline scripts; background is a service worker
- Portrait copy plugin: copies keystone portraits at build into `public/images`
- Local-only data: sample JSON in `public/api/`; uplink stores in localStorage

## Developer workflow

- `npm install` → `npm run build`
- Load unpacked `dist/` in Chrome
- Iterate with `npm run dev` for popup UI only (uplink is a static page driven by `assets/uplink.js` after build)

## CI/CD proposals

1. CI (GitHub Actions)
   - Jobs: install → build → upload artifacts
   - Cache npm + vite/rollup cache
   - Produce a zipped `dist/` artifact (for manual testing or web store upload)
2. Lint/Test
   - Add ESLint + Prettier; minimal Vitest smoke tests for core utilities
3. Release packaging
   - Create a `webstore.zip` without source maps, include `manifest.json`, built JS/CSS, and static HTML/assets
   - Optional: version bump workflow that syncs `manifest.version` and `package.json` version
4. Chrome Web Store
   - Use `chrome-webstore-upload-cli` with a publish token stored in repo secrets
   - Workflow inputs: `EXTENSION_ID`, `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`
5. Signing (Edge Add-ons optional)
   - Consider parallel packaging for Edge store using same build

## Security & privacy

- CSP compliant (no inline JS)
- Request minimal permissions: `storage`, `alarms`, `notifications`
- Future: switch localStorage uplink to POST against backend with auth; consider rate limiting / spam protections on server

## Open questions for DevOps

- Preferred CI template? (single job vs. matrix for OS)
- Artifact retention period and naming conventions?
- Where to store and rotate Chrome Web Store API credentials?
- Automatic versioning strategy (git tags → semantic version → manifest bump)?
- Any org policy on dependency audit (npm audit / Snyk) gates?
- Should we sign builds with Reproducible Builds metadata or SBOM (CycloneDX) for releases?

## Next steps

- Add eslint/prettier config + CI lint job
- Add `npm run package` to zip `dist/` for store upload
- Draft GitHub Actions workflow with gated publish

— End of memo —
