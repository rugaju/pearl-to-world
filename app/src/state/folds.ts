// Every derived value in the game comes from here. These functions are pure:
// events and packs in, state out. Nothing reads the clock, storage or the DOM.

import type { GameEvent } from '../events/types';
import type { GamePack, MapPack, Milestone, Route } from '../packs/types';

export const RUNS_PER_CALENDAR_DAY = 3;

export interface WordProgress {
  /** Separate sessions with a first-try correct answer in Signal Switch. */
  switchSessions: number;
  /** Separate sessions with a first-try build in Letter-Crate Coupling and no crane. */
  cratesSessions: number;
  hints: number;
  firstTryMisses: number;
  /** Index of the last session this word was attempted in, or -1. */
  lastSeenSession: number;
  // Bookkeeping so a word counts at most once per session.
  lastSwitchCredit: number;
  lastCratesCredit: number;
  craneSinceLastBuild: boolean;
}

export interface Session {
  index: number;
  localDate: string;
  runsAllowed: number;
  runsDone: number;
}

export interface DerivedState {
  /** Minor units. */
  wallet: number;
  miles: number;
  runs: number;
  calendarDay: number;
  /** The latest session, or null before the first one. */
  session: Session | null;
  words: Record<string, WordProgress>;
  /** Words whose latest first try was wrong, oldest first. They come back before anything new. */
  missed: string[];
  ownedItems: string[];
}

function emptyState(): DerivedState {
  return { wallet: 0, miles: 0, runs: 0, calendarDay: 0, session: null, words: {}, missed: [], ownedItems: [] };
}

function progressOf(state: DerivedState, word: string): WordProgress {
  return (state.words[word] ??= {
    switchSessions: 0,
    cratesSessions: 0,
    hints: 0,
    firstTryMisses: 0,
    lastSeenSession: -1,
    lastSwitchCredit: -1,
    lastCratesCredit: -1,
    craneSinceLastBuild: false,
  });
}

function apply(state: DerivedState, event: GameEvent): void {
  switch (event.type) {
    case 'SESSION_START':
      state.session = {
        index: state.session ? state.session.index + 1 : 0,
        localDate: event.payload.localDate,
        runsAllowed: event.payload.runsAllowed,
        runsDone: 0,
      };
      break;

    case 'DISPATCH_DONE':
      state.wallet += event.payload.cents;
      state.miles += event.payload.miles;
      state.runs += 1;
      state.calendarDay = Math.floor(state.runs / RUNS_PER_CALENDAR_DAY);
      if (state.session) state.session.runsDone += 1;
      break;

    case 'SHOP_BUY':
      state.wallet += event.payload.cents;
      if (!state.ownedItems.includes(event.payload.itemId)) state.ownedItems.push(event.payload.itemId);
      break;

    case 'RENT_PAID':
      state.wallet += event.payload.cents;
      break;

    case 'HINT_USED': {
      if (event.payload.word === undefined) break;
      const p = progressOf(state, event.payload.word);
      p.hints += 1;
      if (event.payload.kind === 'crane') p.craneSinceLastBuild = true;
      break;
    }

    case 'WORD_ATTEMPT': {
      const { word, game, firstTry, correct } = event.payload;
      const p = progressOf(state, word);
      const session = state.session ? state.session.index : -1;
      p.lastSeenSession = session;
      if (firstTry && !correct) {
        p.firstTryMisses += 1;
        if (!state.missed.includes(word)) state.missed.push(word);
      }
      if (firstTry && correct) {
        state.missed = state.missed.filter((w) => w !== word);
        if (session >= 0 && game === 'switch' && p.lastSwitchCredit !== session) {
          p.switchSessions += 1;
          p.lastSwitchCredit = session;
        }
        if (session >= 0 && game === 'crates' && !p.craneSinceLastBuild && p.lastCratesCredit !== session) {
          p.cratesSessions += 1;
          p.lastCratesCredit = session;
        }
      }
      // A finished build ends this showing of the word, so the crane flag starts fresh next time.
      if (game === 'crates' && correct) p.craneSinceLastBuild = false;
      break;
    }
  }
}

/** Replays the whole log. Order comes from deviceSeq and nothing else. */
export function deriveState(events: readonly GameEvent[]): DerivedState {
  const state = emptyState();
  for (const event of [...events].sort((a, b) => a.deviceSeq - b.deviceSeq)) apply(state, event);
  return state;
}

export type Mastery = 'new' | 'recognised' | 'built';

/** New words go to Signal Switch, recognised words to Letter-Crate Coupling, built words carry a badge. */
export function masteryOf(progress: WordProgress | undefined, game: GamePack): Mastery {
  if (!progress) return 'new';
  if (progress.switchSessions < game.mastery.recognisedSessions) return 'new';
  if (progress.cratesSessions < game.mastery.builtSessions) return 'recognised';
  return 'built';
}

/** v1a: each tablet counts only its own child's miles, so the threshold is milesPerChild times one. */
export function unlockedMilestones(miles: number, map: MapPack): Milestone[] {
  return map.milestones.filter((m) => miles >= m.milesPerChild);
}

export function nextMilestone(miles: number, map: MapPack): Milestone | undefined {
  return map.milestones.find((m) => miles < m.milesPerChild);
}

export function openRoutes(miles: number, map: MapPack): Route[] {
  const unlocked = new Set(unlockedMilestones(miles, map).map((m) => m.id));
  return map.routes.filter((r) => r.unlockedBy === undefined || unlocked.has(r.unlockedBy));
}

export type Depot = 'needs-session' | 'open' | 'closed';

/**
 * The one place a date decides anything. `today` is the tablet's local date (YYYY-MM-DD), passed in by the caller.
 * A new session starts on a later date than the last one. Until then the depot is open while runs remain, then closed.
 */
export function depotStatus(state: DerivedState, today: string): Depot {
  if (!state.session || today > state.session.localDate) return 'needs-session';
  return state.session.runsDone >= state.session.runsAllowed ? 'closed' : 'open';
}

export interface TrickyWord {
  word: string;
  hints: number;
  firstTryMisses: number;
}

/** For the parent peek: words ranked by first-try misses plus hints, most trouble first. */
export function trickyWords(state: DerivedState): TrickyWord[] {
  return Object.entries(state.words)
    .map(([word, p]) => ({ word, hints: p.hints, firstTryMisses: p.firstTryMisses }))
    .filter((w) => w.hints + w.firstTryMisses > 0)
    .sort((a, b) => b.hints + b.firstTryMisses - (a.hints + a.firstTryMisses) || a.word.localeCompare(b.word));
}
