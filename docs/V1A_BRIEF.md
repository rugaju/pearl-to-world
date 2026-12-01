# v1a build brief: the playable loop

## Goal

Two children can each play a complete run on their own Android tablet, offline, using a real map pack and a real word pack. At the end of this slice the game is handed to them and watched for two to three weeks.

The question this slice answers is whether they come back to it unprompted. Nothing after v1a is built until that is known.

## Before any game code: four checks on the real tablets

Each is a throwaway spike of an hour or two. Record the result in `docs/CHECKS.md`. A failure changes the design, so do these first.

| Check | How | If it fails |
| --- | --- | --- |
| Speech offline | Install a one-page test app, turn on airplane mode, speak ten words and two sentences with `speechSynthesis` | Switch the speech wrapper to pre-generated audio files shipped with each word pack |
| Storage | Write records to IndexedDB in the installed app, call `navigator.storage.persist()`, restart the tablet, leave it a week | Bring the v1b backup forward before the playtest |
| Touch | Drag ten large tiles into slots with pointer events; let each child try it | Change drag to tap-to-pick, tap-to-place |
| Round trip | Deferred to v1b, where the API exists | n/a in v1a |

## In scope

1. **App shell.** Vite, React, TypeScript strict. Installable, full screen, landscape, works offline after first load.
2. **First-run setup, behind a parent gate.** Choose which child this tablet belongs to, set a nickname and a 4-digit PIN, load the child's train drawing from a photo. Stored locally. This is a stand-in for pairing, which arrives in v1b.
3. **PIN unlock** on app open. Checked locally against a hash. Wrong tries add a short delay.
4. **Packs.** Load `packs/seed/uganda-congo.map.json` and one word pack per child, bundled with the app. Also load the game pack `packs/seed/default.game.json`, which holds payout per mile, shop items with price ranges, and rent. Validate all three against the schemas at build time and at load.
5. **Event log.** Dexie store of immutable events with the envelope in `CLAUDE.md`. `familyId` and `deviceId` are generated once at setup.
6. **Derived state.** Pure fold functions for wallet, the child's own miles, calendar day, word mastery, and unlocked milestones.
7. **Map screen.** Drawn from the map pack: nodes at their positions, routes between them, locked routes shown as locked. The child's own train sprite sits at headquarters.
8. **Game 1, Signal Switch.** As specified in the plan, including the rule that the three signs cannot be tapped to hear.
9. **Game 2, Letter-Crate Coupling.** As specified, with chunk crates, the tricky chunk highlighted, distractor crates and the crane hint.
10. **Game 3, Cargo Dispatch.** Procedural tickets from the map pack's routes and cargo, inside the child's configured number range. Load, deliver, unload at stops. Tap-to-hear per sentence and per word.
11. **Game 4, Coin Shop.** Procedural prices. Drag coins and bills from the map pack's denominations to pay the exact amount. Four or five items to buy, including the child's train paint and a horn sound.
12. **Run and session.** One run is signal, ticket, load, deliver, payout. Three runs advance the child's calendar one day. After the configured number of runs the depot closes and shows what opens next.
13. **Word selection.** New words go to Signal Switch. A word moves to Letter-Crate Coupling once recognised. A missed word returns later in the same session. Thresholds are in the plan.
14. **Per-child settings,** editable behind the parent gate: number range, operations, stops per ticket, sentence count, coin set, chunked or single letters, runs per session.
15. **Parent peek,** behind the parent gate: this child's tricky words and sums, ranked by hints and first-try misses. A plain list is enough.
16. **Deploy.** A static build reachable from the tablets for install and updates. Standing up the final API container to serve only static files is acceptable if it is quick; otherwise any static host.

## Out of scope

- The API, Postgres, pairing, sync and backup (v1b).
- Auth0, the phone admin, word pack drafting, Builder Quest approval (v1c).
- Shared Company Miles across tablets. Each tablet shows only its own child's miles and unlocks milestones at the per-child threshold.
- Games 5 to 11, map zones beyond the seed pack, a map editor.
- Sound design and illustration beyond simple shapes, the children's drawings and a few effects.
- Friday rent may be left out if time is short. It is the first thing to cut.

## Decisions already made

- Rendering uses DOM and SVG with CSS transitions, not a canvas game engine. Drag and drop, speech and layout are simpler, and nothing here needs a frame loop.
- All speech goes through one wrapper so the engine can be replaced.
- The parent gate in v1a is a long-press plus a simple sum an adult can do and a 6-year-old cannot. It is replaced by real sign-in in v1c.

## Events written in v1a

| Type | Payload |
| --- | --- |
| `WORD_ATTEMPT` | `word`, `game` (`switch` or `crates`), `firstTry`, `correct`, `picked` |
| `HINT_USED` | `kind` (`hear-word`, `hear-sentence`, `crane`), `word` or `ticketId` |
| `DISPATCH_DONE` | `routeIds`, `cents`, `miles`, `firstTry` |
| `SHOP_BUY` | `itemId`, `cents` (negative), `firstTry` |
| `RENT_PAID` | `cents`, `calendarDay` |
| `SESSION_START` | `localDate` (`YYYY-MM-DD`, tablet local date), `runsAllowed` |

`cents` means the map pack's minor units.

A session is the runs between one `SESSION_START` and the next. The depot closes when the session's `DISPATCH_DONE` count reaches `runsAllowed`. A new session may start only when the tablet's local date is later than the last `SESSION_START.localDate`. This is the only place the clock decides anything; folds never read it. For word mastery, "separate days" in the plan means separate sessions.

Payload names are final for v1a. Add fields only by raising the event's `v`.

## Acceptance criteria

- [ ] With the tablet in airplane mode from a cold start, a child can unlock with a PIN and complete three runs.
- [ ] Killing and reopening the app loses nothing: wallet, miles, calendar and mastery are the same.
- [ ] Deleting every derived value and replaying the event log reproduces the same state.
- [ ] Changing the map pack file changes the map, cargo, coins and milestones with no code change.
- [ ] Changing the word pack file changes the words in both word games with no code change.
- [ ] No generated ticket asks for a sum outside the child's configured range or with a negative answer. Covered by tests over many generated tickets.
- [ ] In Signal Switch, tapping a sign never plays its audio.
- [ ] No game has a timer, a countdown or a speed bonus.
- [ ] Using a hint changes no reward. Each hint writes a `HINT_USED` event.
- [ ] A wrong answer costs no coins and is followed by spoken feedback naming what was picked.
- [ ] A word missed on first try appears again later in the same session.
- [ ] The depot closes after the configured number of runs and cannot be reopened by the child.
- [ ] Every event carries `familyId`, `deviceId`, a strictly increasing `deviceSeq` and `playerId`.
- [ ] Each child sees his own drawing as his train.

## Playtest: what to watch for

Hand over the tablets and do not coach unless a child is stuck.

- Do they ask to play on later days without being prompted?
- Does the younger child attempt a word before tapping to hear, or tap first every time?
- Does the Coin Shop produce counting, or frustration?
- Where do they stop mid-run, and what were they looking at?
- Do they talk about their train, the map or what they will buy next?
- After two to three weeks, does the tricky-words list match what their teachers say?

## Suggested order of work

1. The four checks.
2. Scaffold, pack loading and validation, event log, fold functions with tests.
3. Map screen and the run skeleton with placeholder games.
4. Cargo Dispatch, then Coin Shop.
5. Signal Switch, then Letter-Crate Coupling, then word selection.
6. Setup, PIN, settings, parent peek.
7. Offline install, deploy, test on both tablets.
