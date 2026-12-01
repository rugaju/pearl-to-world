# Pearl-to-World: Game Plan

2026-11-30 ·

## Scope and assumptions

This plan defines every game and shared system, in build order. Architecture is a separate step that follows once this is agreed. The working title stands until the boys name the company.

**Decided**

- Two tablets with sync between them.
- Parent admin from a phone, under a parent account.
- Reuse the existing ParkMi and Akeeli stack rather than building new infrastructure.
- No timed arcade racing. Racing returns later as an untimed tuning game.
- Separate wallets per boy, with shared Company Miles.

**Confirmed and assumed**

- Confirmed: each boy has his own Android tablet and unlocks his profile with a 4-digit PIN.
- Players are 6 and 7, working at Tier 1: sight words and phonics, addition and subtraction within 20, US coins and bills, days and months.
- Numbers marked "proposed" are starting values to tune after watching them play.

## Design rules

Every game must meet all eight rules; a game that breaks one is redesigned or cut.

1. **The skill is the mechanic.** Reading, counting or spelling is the move that makes the train go, never a quiz in front of the fun.
2. **Nothing is timed.** Speed pressure rewards guessing.
3. **Help is free and logged.** No penalty and no bonus tied to using hints. Every hint writes an event for the parent view.
4. **Wrong answers teach.** The game shows and says what was picked and how it differs. There is no red X and no lost coins.
5. **Missed items come back.** A missed word or sum returns later in the same session. Only first-try results count toward mastery.
6. **All text can be heard, except answer choices.** Prompts and instructions have tap-to-hear. The options being chosen between do not.
7. **Difficulty is per boy, per skill.** It is set from the parent admin and never inferred from age.
8. **Their work is in the game.** Their company name, their drawings as train sprites, their Lego builds as rewards.

## Core loop and session shape

One run is a single train delivery and takes about 3 to 5 minutes (proposed).

1. **Signal.** Clear the departure signal with one school word (Signal Switch or Letter-Crate Coupling).
2. **Ticket.** Read or hear the dispatch ticket.
3. **Load.** Put the right number of crates on the train.
4. **Deliver.** Watch the train cross the map and drop cargo at each stop.
5. **Payout.** Coins go to his wallet and miles go to the company.
6. **Shop.** Optional: spend coins by paying with the right coins and bills.

**Session.** Three runs advance his calendar one day. After a set number of runs the depot closes for the night and the game shows what opens tomorrow. Proposed limit: 4 runs, about 15 minutes, set per boy in admin. The closing gives them a natural stopping point and a reason to return.

**Progress they can see.** Each boy's wallet and train are his own. The map and the Company Miles bar are shared, and the same milestones go on the paper map on the wall. Each boy has his own calendar.

## Game catalog

Eleven games across three phases; five ship in v1.

| # | Game | Skill | Phase |
| --- | --- | --- | --- |
| 1 | Signal Switch | Word recognition, look-alike discrimination | v1 |
| 2 | Letter-Crate Coupling | Spelling, sound-to-letter mapping | v1 |
| 3 | Cargo Dispatch | Reading comprehension, addition and subtraction | v1 |
| 4 | Coin Shop | Coin and bill values, exact payment, change | v1 |
| 5 | Builder Quests | Real-world Lego building, following a brief | v1 |
| 6 | Route Planner | Geography, comparing and adding distances | 2 |
| 7 | Station Jingles | Patterns, rhythm, music | 2 |
| 8 | Passport Log | Handwriting, short sentences | 2 |
| 9 | Pit Chief | Reading a report, budgeting, cause and effect | 2 |
| 10 | Timetables | Telling time, elapsed time | 3 |
| 11 | Currency Exchange | Multiplication, USD to UGX and CDF | 3 |

Route Planner is a new proposal. Without it, geography is scenery rather than a skill the game asks for.

## v1 game specs

The five v1 games form one loop: a word clears the signal, a ticket is read and loaded, coins are earned and spent, and Lego builds pay in.

### 1. Signal Switch

- **Mechanic:** The train reaches a three-way junction. The dispatcher says the word and uses it in a sentence. Three signs show the word and two look-alikes (where, were, when). He pulls the lever for the matching track.
- **Used for:** A word that is new to him. School words are framed as radio clearance codes, so abstract words like "said" fit.
- **Wrong answer:** The train stops at a soft bumper. Audio spells and says the word he picked, then the target. He tries again.
- **Knobs:** Number of signs (2 or 3), how close the look-alikes are.
- **Rule 6 applies:** The prompt can be replayed. The signs cannot be tapped to hear.

### 2. Letter-Crate Coupling

- **Mechanic:** The dispatcher says the word. Letter crates sit on the dock: the target letters plus one or two distractors. He places crates on the flatbed in order to build the signal car.
- **Used for:** A word he already recognises in Signal Switch.
- **Chunk crates:** On easier settings, letter teams come as one crate ([SH] [I] [P]). For irregular words the tricky part is one highlighted crate ([S] [AI] [D]).
- **Wrong answer:** A wrong crate slides back to the dock and the slot's sound is replayed.
- **Hint:** The crane places the next crate and logs a hint event.
- **Knobs:** Chunked or single letters, number of distractors, whether slot outlines show.

### 3. Cargo Dispatch

- **Mechanic:** A ticket gives the job: "Load 8 crates of bananas in Kampala. Drop 3 at Jinja. Take the rest to Bwindi." He loads the crates, then at each stop unloads the right number. The count left on the train is the answer; there is no separate question.
- **Text:** Two sentences for the younger setting, three to four for the older. Cargo and stations show icons beside the words. Tap-to-hear per sentence and per word.
- **Wrong answer:** The station master counts the crates aloud against the ticket and the difference is shown. He adjusts.
- **Knobs:** Number range, operation (add, subtract, both), number of stops, sentence count.
- **Calendar tie-in:** Some tickets name a day ("Deliver by Friday") so days of the week are read in use.

### 4. Coin Shop

- **Mechanic:** Each item has a price. He drags coins and bills from his wallet tray to the counter until the total matches, then rings the bell.
- **Stock:** Locomotive paint, horn sounds, extra cars, stickers for his train, and Lego quest coupons.
- **Wrong answer:** The shopkeeper counts what is on the counter aloud and says "too much" or "not enough" with the gap shown.
- **Knobs:** Denominations available (start with 1¢, 5¢, 10¢), price range, exact pay or pay-and-check-change.
- **Note:** Prices stay in cents-scale amounts for the younger setting so counting is the real work.

### 5. Builder Quests

- **Mechanic:** A quest card asks for a real build: "Build a station for Jinja with a platform and a roof." He builds it in Lego and shows a parent. The parent approves it from the phone and coins arrive in his wallet.
- **Source:** Quests unlock from map milestones or are bought as coupons in the Coin Shop.
- **Why it is in v1:** It is the cheapest feature to build and the strongest link to what they already love.

## Later game specs

These six are specified only far enough to check they fit the rules and the event model; details wait until v1 has been played.

### 6. Route Planner (phase 2)

- **Mechanic:** Two routes to the destination are shown with distances per leg. He picks one. The shorter route pays more miles per run; a rainy-season route may be closed.
- **Skill:** Comparing numbers first, adding legs later. Place names and positions are learned by use.

### 7. Station Jingles (phase 2)

- **Mechanic:** When a station unlocks, he composes a four-note tune on an on-screen stylophone or piano. It plays whenever any train arrives there, on both tablets.
- **Skill:** Patterns and rhythm. A copy-the-pattern variant can gate border crossings.

### 8. Passport Log (phase 2)

- **Mechanic:** Each new place adds a passport page. He traces or writes the place name and one short sentence with a stylus, then stamps it.
- **Checking:** A parent approves pages from the phone. The app does not judge handwriting.

### 9. Pit Chief (phase 2)

- **Mechanic:** He reads a track and weather report, chooses tyres and parts within a budget, then watches a simulated rally. The result follows from the choices.
- **Skill:** Reading for a purpose, budgeting, cause and effect. Untimed throughout.

### 10. Timetables (phase 3)

- **Mechanic:** Tickets carry departure times and journey lengths. He sets the station clock for arrival, or picks the train that arrives on time.

### 11. Currency Exchange (phase 3)

- **Mechanic:** Crossing a border requires paying in local money. He converts USD to UGX or CDF at a simplified fixed rate at an exchange booth.
- **Skill:** Multiplication and place value with large numbers.

**Map growth is content, not a game.** Kenya, Tanzania, Rwanda and the sea route to Houston arrive as new nodes, cargo and tickets for the games above.

## Shared systems

Six systems sit under all the games; each is derived from the event log rather than stored as a changeable number.

- **Wallets.** One per boy, in cents. The balance is the sum of his payout, purchase and grant events. Only his tablet and the parent phone write to it.
- **Company Miles.** The sum of miles from every child's deliveries in the family. Map milestones unlock at mile thresholds and are computed, never stored. Proposed pace: one milestone about every week of normal play.
- **Calendar.** Each boy has his own calendar, so it works offline. His day advances with every three runs he completes. Friday pays station rent to his wallet. The month sets a dry or rainy tag that tickets and routes can use.
- **Word mastery.** Each word, per boy, moves through four states. Proposed thresholds:
   1. New: starts in Signal Switch.
   2. Recognised: first-try correct in Signal Switch on 2 separate days. Moves to Letter-Crate Coupling.
   3. Built: first-try correct in Letter-Crate Coupling with no hint on 3 separate days.
   4. Certified: shown as a badge on his signal car. Returns occasionally as review.
- **Hint and struggle log.** Every tap-to-hear, crane hint and wrong first try is an event tagged with the word or sum. The parent view ranks this week's tricky words and sums per boy.
- **Difficulty settings.** Per boy: number range, operations, stops per ticket, sentence count, coin set, chunked or single letters, runs per session.

## Content pipeline

The parent's weekly job is one step, about five minutes: enter the week's school words and approve the generated pack.

- **Weekly word pack.** For each word the pack holds: the word, a context sentence, two look-alike distractors, and a chunk split with any tricky part marked. A language model drafts the pack from the word list and the parent reviews it before it goes live. Each word is also played once to catch speech mispronunciations.
- **Procedural tickets.** Cargo Dispatch tickets are generated from tables of routes and cargo, within each boy's difficulty settings. Sentence templates vary so tickets do not read identically.
- **Procedural shop.** Prices are generated within the configured range and coin set.
- **Builder Quests.** A small hand-written list per map zone; these are few and worth writing by hand.
- **Match the school.** Ask each teacher for the weekly word list, the current maths focus, and the phonics programme in use, so chunk splits follow what is taught in class.

## Phasing

v1 ships in three slices so the boys play in the first slice; each later phase starts only if its gate passes.

1. **Day 0: co-design.** No code. The boys name the company and each draws his locomotive. Photos of the drawings become the train sprites. Collect five real school words.
2. **v1a: playable loop.** Games 1 to 4 on both tablets with hardcoded words, stored on the tablet and playable offline. Five map nodes: Kampala, Jinja, Entebbe, Bwindi, Goma. The shared miles bar is hidden.
   - *Gate:* over the following two to three weeks, do they ask to play without prompting, and does the younger one attempt to read before tapping to hear?
3. **v1b: sync.** Both tablets share Company Miles and the map. Wallets are backed up off the device.
4. **v1c: parent admin.** Phone admin for word packs, difficulty settings, the tricky-words view and Builder Quest approvals. Game 5 goes live.
   - *Gate:* the weekly pack takes about five minutes, and the tricky-words view matches what teachers report.
5. **Phase 2.** Route Planner, Station Jingles, Passport Log, Pit Chief. East Africa map expansion.
6. **Phase 3.** Timetables, Currency Exchange, the sea route to Houston and Texas content. Tier 2 curriculum.

Rough time estimates are under Build order and first checks.

## Handoff to architecture

The games above need the events below. The six questions they raised are answered and carried into the architecture sections that follow.

**Events the v1 games emit**

| Event | Written by | Carries |
| --- | --- | --- |
| `WORD_ATTEMPT` | Tablet | word, game (switch or crates), first try or retry, correct, option picked |
| `HINT_USED` | Tablet | kind (tap-to-hear, crane), word or ticket |
| `DISPATCH_DONE` | Tablet | route, cents paid, miles, first-try correct |
| `SHOP_BUY` | Tablet | item, cents (negative), first-try correct |
| `RENT_PAID` | Tablet | cents, calendar day |
| `QUEST_CLAIMED` | Tablet | quest |
| `ADMIN_GRANT` | Parent phone | player, cents, reason (quest approved, bonus) |
| `CONFIG_SET` | Parent phone | player, difficulty settings |
| `PACK_PUBLISHED` | Parent phone | week, word pack |

Every event also carries a globally unique id, the device, a per-device sequence number and the player.

**Answer****s**

- One boy per Android tablet, each with a 4-digit PIN.
- Reuse the deployment platform and ASP.NET Core; skip the gateway, message bus and reporting stack.
- Hosted on Hostinger behind Cloudflare, usable from anywhere.
- Offline play is in v1.
- Parent admin is open to a second parent or a grandparent.
- The calendar is per boy; the database is Postgres.

## Architecture decisions

The system is one offline-first tablet app, one small API and one Postgres database, deployed on the existing Hostinger platform.

| Area | Choice | Reason |
| --- | --- | --- |
| Tablet app | Installed web app on Android Chrome: React, TypeScript, Vite | One codebase for tablets and the parent phone; updates on deploy |
| Offline | Service worker for the app, IndexedDB for the event log and outbox | Play never depends on the network |
| Backend | One ASP.NET Core minimal API with Dapper, which also serves the app files | Familiar from ParkMi; one container to run |
| Database | Postgres in a container with its own volume | Light, and separate from business data |
| Hosting | Hostinger VPS under Dokploy, as its own project, off the ParkMi production nodes | Existing platform; isolated from production |
| Edge | Cloudflare Tunnel and WAF on a dedicated hostname | Remote access with no open ports |
| Child sign-in | Device token from one-time pairing, plus a local 4-digit PIN | Works offline; the token is the real credential |
| Parent sign-in | Auth0, as a separate application | Supports several adults |
| Deploy | GitHub Actions builds the image, pushes to GHCR, Dokploy pulls it | Same pattern as ParkMi |
| Left out | API gateway, message bus, reporting stack | One service has nothing to route or queue |

## Components

Each tablet plays from its own cached app and event log, and syncs through Cloudflare to a single API that stores events in Postgres. The parent phone uses the same API after signing in with Auth0.

## Tablet app

The tablet is the source of truth for its own boy; the server is a relay and a backup.

- **Local event log.** Every game action appends an event to IndexedDB. Wallet, miles, mastery and calendar are computed by folding over the log, never stored as editable numbers.
- **Outbox.** Unsent events stay flagged until the server acknowledges them. Sending the same event twice is harmless.
- **Sync triggers.** On app open, after each run, and when the connection returns.
- **Offline app.** The service worker caches the app, images, sounds and the current word pack. The next week's pack downloads whenever the tablet is online.
- **Storage safety.** The app requests persistent storage. If the tablet is reset, pairing again restores the full history from the server.
- **Speech.** Uses the tablet's built-in speech engine. Whether it works offline depends on the voice data installed on the device, so this is the first thing to test. Fallback: audio files generated with each word pack and cached.
- **Time.** Device clocks are not trusted. Order comes from per-device sequence numbers, and the calendar comes from run counts.
- **Parent admin.** The same web app serves the admin screens to a phone browser, behind parent sign-in.

## Sync API

Everything moves as events through one feed, including settings and word packs, so there is a single sync mechanism to build and test.

| Endpoint | Caller | Purpose |
| --- | --- | --- |
| `POST /api/pair` | Tablet | Exchange a pairing code for a device token |
| `POST /api/events` | Tablet | Upload a batch of events; duplicates by id are ignored |
| `GET /api/events?after={cursor}` | Tablet | Download events newer than the cursor |
| `POST /api/admin/events` | Parent | Grants, settings changes, published word packs |
| `GET /api/admin/summary` | Parent | Wallets, miles, tricky words and sums per boy |
| `POST /api/admin/pairing-codes` | Parent | Create a short-lived pairing code for a boy |
| `POST /api/admin/devices/{id}/revoke` | Parent | Cut off a lost tablet |

**Consistency rules**

1. An event is immutable and has a globally unique id. The server inserts with `ON CONFLICT (id) DO NOTHING`.
2. A tablet may only write events for the boy it is paired to. The server rejects anything else.
3. Each wallet therefore has one tablet writing to it, plus parent grants, which only add.
4. Company Miles are a sum across both boys, so events can arrive in any order.
5. Milestones and mastery are computed from the log on each device and never sent.
6. Settings and word packs take the latest parent event by server order.
7. The download cursor is the server's sequence number. A cursor of zero returns the full history, which is how a reset tablet restores.

## Data model

Six tables hold everything, each scoped to a family; the event table is the only one that grows.

| Table | Key columns | Notes |
| --- | --- | --- |
| `family` | `id`, `label`, `created_at` | One row per household. Every other table carries `family_id` |
| `adult` | `id`, `family_id`, `auth0_sub`, `role` | Parents and other adults who can use the admin for that family |
| `player` | `id`, `family_id`, `label`, `pin_hash` | One row per child. The label is a nickname, not a real name |
| `device` | `id`, `family_id`, `player_id`, `token_hash`, `paired_at`, `revoked_at` | One row per tablet, bound to one child |
| `pairing_code` | `code`, `family_id`, `player_id`, `expires_at`, `used_at` | Single use, short-lived |
| `event` | `id` (uuid, primary key), `server_seq` (bigserial, unique), `family_id`, `device_id`, `device_seq`, `player_id`, `type`, `payload` (jsonb), `client_ts`, `received_at` | Append-only. Indexed on `(family_id, server_seq)` and on `(player_id, type)` |

- **Summaries** for the parent view are SQL views over `event`: wallet balance per boy, total miles, and hint and miss counts per word. At a handful of families the views need no caching.
- **No sensitive data.** The database holds no real names, birth dates or school names.
- **Schema changes** to event payloads are additive. Each event carries a version number so old events stay readable.

## More children and more families

The design supports any number of children per family and any number of families, with the family as the boundary for all data.

- **More children.** Add a player in the admin and pair a tablet. Each child still has exactly one tablet, which keeps each wallet to a single writer.
- **Milestone pacing.** Mile thresholds scale with the number of active children in the family, so a family of four does not unlock the map twice as fast as a family of two.
- **Family scope.** The server takes the family from the device token or the adult's sign-in, never from the request. Every query filters on `family_id`. One family cannot see another's events, words, wallets or miles.
- **Per family:** company name, train drawings, map pack, word packs, difficulty settings, Company Miles and map progress.
- **Shared by all families:** the app and the games.
- **Adding a family** is done by you, by hand, in v1: create the family and its first adult account.

**Deliberately not built in v1**

- Self-service sign-up, invitations and password recovery flows.
- A map editor. Map packs are written as files and loaded by you.
- Billing, usage limits and a public privacy policy.

**To decide before a second family joins**

- [ ] What you tell other parents about the data held on their children. It is nicknames, play events and school word lists only, but it sits on your server and you are responsible for it. Access stays with close friends and family until a decision to scale.
- [ ] Who pays for model usage if many families join. At a few families the cost is negligible.
- [ ] Who writes each new family's map pack.

## Map packs and word pack drafting

Both the map and the weekly words are data loaded per family, so no family's content is written into the code.

### Map pack

A map pack is one JSON file per family, published through the event feed as `MAP_PUBLISHED` and cached on the tablets. The Uganda, Congo and Texas map is the first pack and is loaded as seed data.

| Part | Holds |
| --- | --- |
| Zones | Name, unlock order, mile threshold |
| Nodes | Name, position, zone, icon, role (headquarters, station, port) |
| Routes | From, to, distance, terrain, months closed |
| Cargo | Name, icon, where it is loaded |
| Seasons | Month to weather tag |
| Money | Currency and the coins and bills in use |
| Quests | Builder Quest text, what unlocks it, reward |

- **Drawn from data.** The map is drawn from node positions and routes over a plain background, so a new family needs no artwork. A custom background image is optional.
- **Money is per family.** A family in Kampala can play in shillings while yours plays in dollars.
- **Validation.** A pack is checked against a schema before it can be published: every route joins two existing nodes, every zone is reachable, thresholds rise in order.
- **Cost of this choice.** The v1 map looks plainer than a hand-illustrated one would. That is the price of making it configurable from the start.

### Word pack drafting

A parent pastes the week's words into the admin, a small Claude model drafts the pack on the server, and the parent approves it before it reaches a tablet.

1. The parent enters 5 to 10 words and picks the child.
2. The API calls the model with a fixed output schema: word, context sentence, two look-alikes, chunk split, tricky part.
3. The server checks the draft by rule: the chunks join back into the word, the sentence contains the word, the look-alikes are real words and differ from the target.
4. The parent sees the draft, edits anything, plays each word aloud, and approves.
5. Approval publishes the pack as an event. Nothing a model wrote reaches a child without an adult approving it.

- **Manual entry always works.** Every field can be typed by hand, so drafting is a convenience and not a dependency.
- **Key and limits.** The model key stays on the server, with a small weekly limit per family.
- **Timing.** Drafting arrives in v1c. In v1a the first pack is written by hand.

## Auth and pairing

Tablets authenticate with a device token and parents with Auth0; the PIN is a profile lock between brothers, not a security boundary.

- **Pairing.** A parent creates a pairing code for one boy in the admin. Entering it on the tablet returns a long random device token, bound to that boy. The server stores only its hash.
- **Device token.** Sent as a bearer token on every tablet call. It can be revoked from the admin if a tablet is lost.
- **PIN.** Set by a parent in the admin. Its hash is delivered at pairing and checked on the tablet, so unlocking works offline. Wrong tries add a short delay.
- **Parents.** Auth0 sign-in in the phone browser. Each adult account belongs to one family and can act only within it. A family can have several adults, which covers a second parent or a grandparent.
- **Edge.** Cloudflare rate-limits the pairing endpoint. Nothing else on the host is exposed.

## Deployment

One repository builds one image; the stack is two containers, the API and Postgres.

- **Repository layout.** `app/` (tablet and admin web app), `api/` (ASP.NET Core), `packs/` (word pack schema and samples), `docs/` (this plan).
- **Pipeline.** GitHub Actions builds the web app into the API image and pushes it to GHCR. Dokploy deploys by pulling from the registry, never by building on the host.
- **Routing.** The Cloudflare Tunnel points at the API container on the stack's own network. No host ports are published, which avoids port clashes with other services on the node.
- **Isolation.** A separate Dokploy project, network, hostname and database credentials. Nothing is shared with ParkMi or other Akeeli services except the platform.
- **Caching.** The service worker file and the entry page are served uncached so app updates reach the tablets. Hashed assets are cached long-term.
- **Backups.** A nightly Postgres dump is copied off the server. Each tablet also holds its own boy's history.
- **Uptime.** If the server is down, play continues and sync resumes later. No alerting is needed beyond a failed-backup notice.

## Build order and first checks

Four short checks on the real tablets come before any game code, because each could change the design.

**Checks first**

- [ ] Speech in airplane mode: does the tablet read words aloud with no connection, and is the voice clear enough for a 6-year-old?
- [ ] Storage: does data in the installed web app survive a restart and a week unused?
- [ ] Touch: does dragging crates and coins feel right with small fingers on these screens?
- [ ] Round trip: pair a tablet, create events offline, sync, wipe the tablet, pair again and confirm the history returns.

**Slices**

| Slice | Contents | Rough part-time estimate |
| --- | --- | --- |
| Day 0 | Co-design with the boys; collect five school words | One evening |
| v1a | Games 1 to 4, offline, on both tablets; hardcoded words | 2 to 3 weeks |
| v1b | API, Postgres, pairing, sync, restore, backups | 1 to 2 weeks |
| v1c | Parent admin, word packs, Builder Quests | 1 to 2 weeks |

The estimates are guesses for evening work with Claude Code doing most of the typing. v1a is the one to protect: the boys can play at the end of it, and nothing after it is worth building if they do not come back.

**Still open**

- [ ] Confirm the word pack drafting approach under Map packs and word pack drafting.
- [ ] Separate Auth0 tenant, or a new application in the existing one.
- [ ] Which VPS node hosts the stack.
