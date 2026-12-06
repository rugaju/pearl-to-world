# Pearl-to-World

A learning game for children aged about 6 to 7, played on Android tablets. Children run a train company on a family-specific map. Reading, spelling, arithmetic and money skills are the game mechanics. A parent manages words, difficulty and rewards from a phone.

The full specification is `docs/PLAN.md`. Read it before planning any work. If this file and the plan disagree, stop and ask.

## Current slice

**v1a: playable loop, client only.** The brief is `docs/V1A_BRIEF.md`.

Build only what the current slice names. Do not scaffold the API, sync, admin or later games early, even where it looks convenient. Update this section when a slice is finished.

## Stack

| Part | Choice |
| --- | --- |
| Tablet and admin app | React, TypeScript (strict), Vite, installed web app on Android Chrome |
| Offline | Service worker via `vite-plugin-pwa`; IndexedDB via Dexie |
| API (from v1b) | One ASP.NET Core minimal API with Dapper; also serves the built app |
| Database (from v1b) | Postgres |
| Parent sign-in (from v1c) | Auth0 |
| Deploy | GitHub Actions builds one image, pushes to GHCR; Dokploy pulls it. Cloudflare Tunnel in front. No published host ports |

Not used, do not add: API gateway, message bus, reporting stack, a state management library beyond what React provides unless the brief says so.

## Repository layout

```
app/        tablet and admin web app
api/        ASP.NET Core API (v1b onward)
packs/      JSON schemas and seed data for map packs, word packs and the game pack
docs/       PLAN.md, slice briefs
```

## Design rules for every game

A game that breaks one of these is wrong, even if it works.

1. The skill is the mechanic. No quiz gates in front of the fun.
2. Nothing is timed. No countdowns, no speed bonuses.
3. Help is free and logged. No penalty and no reward tied to using or avoiding hints.
4. Wrong answers teach: show and say what was picked and how it differs. No red X, no lost coins.
5. Missed items return later in the same session. Only first-try results count toward mastery.
6. All text can be heard, except the answer choices being chosen between.
7. Difficulty is per child, per skill, from settings. Never inferred from age.
8. The children's own work appears in the game: company name, train drawings.

## Architecture invariants

- **Events are the only source of truth.** Every game action appends an immutable event. Wallet, miles, mastery, calendar and unlocks are computed by folding over events. Never store a mutable balance or counter.
- **Event envelope:** `id` (UUID), `v` (payload version), `familyId`, `deviceId`, `deviceSeq` (monotonic per device), `playerId`, `type`, `payload`, `clientTs`. `clientTs` is informational; never order or decide by it.
- **Family scope from day one.** Every event and every stored record carries `familyId`, including in v1a where there is one family.
- **One tablet per child.** A device is bound to one player. A device writes events only for that player.
- **Shared values are additive or derived.** Company Miles is a sum. Milestones are computed from the sum and never stored.
- **The calendar is per child**, derived from that child's completed runs.
- **Content is data.** Maps and words come from packs in `packs/` that validate against the schemas there. No place names, words, prices or cargo in code.
- **Fold functions are pure** and live in one module with unit tests. UI reads derived state; it does not compute it.

## Conventions

- TypeScript strict mode; no `any` without a comment explaining why.
- Event types and pack types are defined once and shared; generate or hand-write types from the JSON schemas and keep them in step.
- Touch first: pointer events, targets at least 56 px, no hover-only affordances, no small text.
- Child-facing screens use almost no text beyond game content. Parent-facing screens are plain and minimal.
- Speech goes through one wrapper module so the engine can be swapped for cached audio files.
- No analytics, no third-party scripts, no network calls in v1a.
- No real names, birth dates or school names anywhere in data or fixtures. Use nicknames.

## Testing

- Unit tests for every fold function and for the ticket and price generators.
- Generator tests assert bounds: every generated sum stays inside the child's configured range and has a non-negative answer.
- Pack validation runs in tests against every file in `packs/seed/`.
- Games are verified by playing on a real tablet. Say plainly when something has only been tested in a desktop browser.

## Commands

Run from `app/`. On Windows, open the folder with an upper-case drive letter (`C:\...`); Vitest fails to find its runner from `c:\...`.

```
npm install              # install
npm run dev              # dev server
npm test                 # all unit tests
npm run build            # type-check, validate packs, build to app/dist
npm run validate-packs   # validate every file in packs/seed
```
