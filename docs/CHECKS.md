# Tablet checks

Results of the checks in `docs/V1A_BRIEF.md`, run with the throwaway pages in `spikes/checks/`. Fill in one column per tablet. Use nicknames only.

Install first: open the checks address in Chrome on the tablet while online, reload once, then Chrome menu, "Install app" (or "Add to Home screen"). Open it from the home screen for every step below. The front page should say "Running as installed app: yes" and "Offline cache ready: yes".

## Provisional run on a phone (not a tablet result)

Run on 2026-12-04 on a Samsung S24 while the tablets were not yet available. Browser was Microsoft Edge for Android 158 (Chromium), not Chrome, installed to the home screen, 780 x 360 css px, pixel ratio 3. Repeat everything on the real tablets in Chrome.

- **Install and offline:** ran as an installed app, opened offline from cache.
- **Speech, offline:** all 10 words, 5 place names, 2 sentences and both spell-then-say items reported a start, typically 5 to 20 ms after the tap (one sentence took 1203 ms). The browser listed 0 voices, so the default voice was used and "local" could not be read from the list. Every item was heard. Some Ugandan place names were pronounced with English rules; fix with `spokenName` respellings in the map pack once heard on the tablets. Working decision: build on `speechSynthesis`.
- **Storage:** persistent storage granted: true. 470 KB used. Records still present offline at 0.19 days. Record count and ids were not captured. 7-day reading due 2026-12-11.
- **Touch:** not run.

## Tablets

| | Tablet A | Tablet B |
| --- | --- | --- |
| Child (nickname) | | |
| Model | | |
| Android version | | |
| Chrome version | | |
| Text-to-speech engine and voice (Settings, Accessibility, Text-to-speech) | | |
| Screen line from the front page | | |

## 1. Speech offline

1. Online, open Speech and tap two words to confirm sound.
2. Turn on airplane mode. Force-stop the app. Open it again from the home screen.
3. Tap every word, place, sentence and spell button.
4. Have the child listen to three words and say each one back.

| | Tablet A | Tablet B |
| --- | --- | --- |
| Number of voices listed; any marked local? | | |
| Voice used | | |
| All 10 words spoke offline | | |
| All 5 place names spoke; any said wrongly? | | |
| Both sentences spoke | | |
| Spelling was clear letter by letter | | |
| Typical "started after" delay (ms) | | |
| Child repeated 3 of 3 words | | |
| Second tap cuts off the first cleanly | | |

**Pass:** everything speaks offline from a cold start and the child can repeat the words.
**Result:**
**Decision:** keep `speechSynthesis` / use `spokenName` and `spokenWord` respellings / switch to pre-generated audio files.

## 2. Storage

1. Tap "Ask for persistent storage", then "Write 500 records". Copy the numbers.
2. Force-stop and reopen.
3. Restart the tablet and reopen.
4. Leave the app unopened for 7 days. Open it in airplane mode.

| | Tablet A | Tablet B |
| --- | --- | --- |
| Date written | | |
| Persistent storage granted | | |
| Count / first id / last id after writing | | |
| Same after force-stop | | |
| Same after restart | | |
| Same after 7 days, opened offline (date) | | |

**Pass:** count and ids identical at every step on both tablets.
**Result:**
**Decision:** proceed / bring the v1b backup forward before the playtest.

## 3. Touch

Each child fills all ten slots three times without coaching: drag at 96 px, drag at 56 px, then tap mode at 96 px. Copy the counter line after each.

| | Tablet A | Tablet B |
| --- | --- | --- |
| Drag 96 px: placed / missed / cancelled | | |
| Drag 56 px: placed / missed / cancelled | | |
| Tap 96 px: placed / missed | | |
| Page scrolled, zoomed or refreshed during a drag | | |
| Palm or second-finger trouble | | |
| Which mode the child preferred | | |

**Pass:** both children fill ten slots by drag with few misses and no browser interference.
**Result:**
**Decision:** drag / tap-to-pick, tap-to-place. Tile size for games: ___ px.

## 4. Round trip

n/a in v1a. Deferred to v1b, where the API exists.
