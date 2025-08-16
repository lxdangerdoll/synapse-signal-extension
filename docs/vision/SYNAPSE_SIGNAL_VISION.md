# Synapse Signal — Chrome Extension Vision (Draft)

Status: Draft for review
Date: 2025-08-16

## Concept

Synapse Signal is a miniature ship’s command terminal embedded in the browser. It delivers live transmissions, deep archive access, and a community uplink—turning everyday browsing into an always-on narrative portal.

Core metaphor: a “mini bridge console” that lives in the toolbar and side panel, blending utility and ARG storytelling.

## UI/UX Overview

- Toolbar Icon: Spark of Connection in neon blue/yellow; subtle idle glow; pulse on new signals.
- Popup: 400×600 panel with tabs — Signal Feed, Deep Archive, Crew Roster, Community Uplink.
- Side Panel: Full-height terminal layout with inline docs viewer and Dice Roller.
- Theming: Dark-by-default (cosmic blue/black), optional light skin; Orbitron headers; subtle glitch/flicker on decrypt events.

## Feature Pillars

- Live ARG Delivery: push-style updates for story beats and clues; optional “encrypted” reveal.
- Mini-Terminal Commands: `/scan`, `/crew`, `/decode [file]` for immersive, in-universe actions.
- Archive Sync: pulls from the same JSON/docs as site; offline-capable via caching.
- Personalization: follow specific strands (Wanderer, Lyra-7, etc.) and unlock cosmetic console skins.

## Strategic Alignment

- Gateway Protocol: persistent portal that brings The Signal to users, not vice versa.
- Shepherd Protocol: connected “flock” via Community Uplink for local sharing and votes.
- Eiko Fan Protocol: the act of live creation and delivery is the experience.

## Roadmap (Phased)

1) Core Infrastructure: MV3 baseline, React/Vite UI, Side Panel, Archive seed, Signal Feed.
2) ARG Integration: terminal commands, encrypted deliveries, community votes, lore context.
3) Persistent Engagement: notifications, background sync, polish and skins, promo/live events.

## Tech Stack

- Manifest V3, React 18 + Vite + TypeScript, Side Panel API.
- localStorage/IndexedDB for local data; optional WebSocket/Fetch for live updates.
- CSP-safe HTML (no inline JS), multi-entry build (popup, sidepanel, uplink, background).
