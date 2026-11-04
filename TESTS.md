# TESTS — coverage matrix (Glance v0.6.0)

Last updated: 2026-11-03 (v0.6.0 — SDK 0.0.16, contextual menu, SDK floor guard).

Full taxonomy + discipline: `~/.claude/skills/coverage-matrix/SKILL.md`. Empty cells block the next ship. `/ship-app` blocks if this file has unfilled cells.

## Use case × failure mode

| Use case | Happy | Bad URL | r.jina.ai down | Worker auth fail | Stale cache | Auth-walled site |
|---|---|---|---|---|---|---|
| Sources picker → article list | e2e | n/a | manual:hw | n/a | manual:hw | n/a |
| Tap source → fetch homepage | e2e | unit:extract | manual:hw | n/a | manual:hw | manual:hw |
| Tap article → fetch body | e2e | unit:extract | manual:hw | n/a | manual:hw | manual:hw |
| Paginated text reading | e2e | n/a | n/a | n/a | n/a | n/a |
| Swipe-end → next article | e2e | n/a | n/a | n/a | n/a | n/a |
| Double-tap = back navigation | e2e | n/a | n/a | n/a | n/a | n/a |
| v0.6.0 contextual menu: Next article opens the cursor article from the list, Refresh re-fetches the open article (loading state, then pages), Back to sources from the reader; spec passes the SDK page-menu validator | e2e:9-11 + unit:menu | unit:menu (limits, unique ids, no exit item) | manual:hw (cold r.jina.ai fetch exceeds any harness timeout) | n/a | e2e:10 (Refresh bypasses the body cache) | n/a |
| Menu Next / Previous while already in the reader steps to the neighbouring article and moves the list cursor with it | manual:hw (the neighbour is an uncached cold fetch in the simulator run) | n/a | n/a | n/a | n/a | n/a |
| Repaint during an in-flight fetch (foreground enter, which the OS menu also sends) keeps the loading screen | e2e:10 (`reader:loading` marker after the menu click) | n/a | n/a | n/a | n/a | n/a |
| SDK floor: pin ≥ 0.0.16, installed = pin, `app.json` `min_sdk_version` = installed (0.0.14 / 0.0.15 re-fire timers, see KNOWN_QUIRKS) | unit:sdk-floor | unit:sdk-floor | n/a | n/a | n/a | n/a |
| ESPN news adapter | unit:adapters | unit:adapters | manual:hw | n/a | n/a | n/a |
| ESPN league picker | manual:DOM | unit:source | n/a | n/a | n/a | n/a |
| Inbox / share-sheet paste | manual:DOM | unit:paginate | n/a | n/a | n/a | n/a |
| Clipboard auto-import on focus | manual:DOM | n/a | n/a | n/a | n/a | n/a |
| Read-state tracking (✓ markers) | unit:read-state TODO | n/a | n/a | n/a | manual | n/a |
| Worker adapter for auth-walled site | manual:hw | n/a | manual:hw | manual:hw | manual:hw | manual:hw |
| Glasses display rendered | e2e screenshot | n/a | n/a | n/a | n/a | n/a |

## By dimension (status)

- **Static:** lint+tsc ✓, app-json validation ✓, network whitelist matches code TODO
- **Unit:** 660 tests across `src/` modules (17 site fixtures × ~25 extraction guards, plus menu + SDK floor)
- **E2E:** `scripts/regression.mjs` (`npm run test:e2e`, simulator 0.9.5 via `npm run sim`) — 16/16 (state log, swipe, double-tap, contextual menu). The idle-liveness check passes with zero state logs because the sources view repaints only on input; it is a smoke check, not a guard.
- **Backend integration:** `scripts/test-backends.mjs` (against r.jina.ai + ESPN APIs), `scripts/test-extraction.mjs` (markdown extraction)
- **Performance:** no enforced budgets — TODO bundle size budget, fetch latency p95
- **Security:** Worker template handles auth-walled sites; no secrets in source ✓
- **Privacy:** read state stored locally per source ✓
- **Compatibility:** WKWebView-tested via shared `test-webkit` pattern (with Cue)
- **Regression:** chunked-POST pattern, ESPN news adapter (was: scoreboard adapter)

## Outstanding gaps before v0.5 ship

- [ ] Worker adapter integration test (mocked auth flow)
- [ ] iOS Shortcut share-sheet flow (manual)
- [ ] Pocket / Readwise OAuth import (planned)
- [ ] Read-state filter ("show unread only") test
- [ ] Network whitelist consistency check
