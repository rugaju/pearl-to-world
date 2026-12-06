import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { EventType, GameEvent, PayloadByType } from '../events/types';
import type { GamePack, MapPack } from '../packs/types';
import { depotStatus, deriveState, masteryOf, nextMilestone, openRoutes, trickyWords, unlockedMilestones } from './folds';

const seed = (name: string): unknown => JSON.parse(readFileSync(join(__dirname, '../../../packs/seed', name), 'utf8'));
const map = seed('uganda-congo.map.json') as MapPack;
const game = seed('default.game.json') as GamePack;

/** Builds a log with correct envelopes so tests read as a list of things that happened. */
function log() {
  const events: GameEvent[] = [];
  const add = <T extends EventType>(type: T, payload: PayloadByType[T]) => {
    events.push({
      id: `e${events.length + 1}`,
      v: 1,
      familyId: 'f',
      deviceId: 'd',
      deviceSeq: events.length + 1,
      playerId: 'p',
      clientTs: 0,
      type,
      payload,
    } as GameEvent);
    return api;
  };
  const api = {
    events,
    session: (localDate: string, runsAllowed = 4) => add('SESSION_START', { localDate, runsAllowed }),
    run: (miles = 4, cents = 20) => add('DISPATCH_DONE', { routeIds: ['r'], cents, miles, firstTry: true }),
    buy: (itemId: string, price: number) => add('SHOP_BUY', { itemId, cents: -price, firstTry: true }),
    rent: (cents: number, calendarDay: number) => add('RENT_PAID', { cents, calendarDay }),
    attempt: (word: string, gameName: 'switch' | 'crates', firstTry: boolean, correct: boolean) =>
      add('WORD_ATTEMPT', { word, game: gameName, firstTry, correct, picked: word }),
    hint: (kind: 'hear-word' | 'hear-sentence' | 'crane', word?: string) => add('HINT_USED', { kind, word }),
  };
  return api;
}

describe('wallet, miles and calendar', () => {
  it('start at zero', () => {
    expect(deriveState([])).toMatchObject({ wallet: 0, miles: 0, runs: 0, calendarDay: 0, session: null });
  });

  it('wallet is payouts plus rent minus purchases; miles is the sum of deliveries', () => {
    const l = log().session('2026-01-01').run(4, 20).run(8, 40).rent(25, 1).buy('paint-red', 35);
    const s = deriveState(l.events);
    expect(s.wallet).toBe(20 + 40 + 25 - 35);
    expect(s.miles).toBe(12);
    expect(s.ownedItems).toEqual(['paint-red']);
  });

  it('three runs advance the calendar one day', () => {
    const l = log().session('2026-01-01', 10);
    expect(deriveState(l.run().run().events).calendarDay).toBe(0);
    expect(deriveState(l.run().events).calendarDay).toBe(1);
    expect(deriveState(l.run().run().run().events).calendarDay).toBe(2);
  });

  it('hints never change the wallet', () => {
    const plain = log().session('2026-01-01').run();
    const hinted = log().session('2026-01-01').hint('hear-word', 'said').hint('crane', 'said').hint('hear-sentence').run();
    expect(deriveState(hinted.events).wallet).toBe(deriveState(plain.events).wallet);
  });

  it('a wrong answer costs no coins', () => {
    const l = log().session('2026-01-01').run().attempt('said', 'switch', true, false);
    expect(deriveState(l.events).wallet).toBe(20);
  });
});

describe('replay', () => {
  it('gives the same state every time, and order comes from deviceSeq alone', () => {
    const l = log().session('2026-01-01').attempt('said', 'switch', true, false).attempt('said', 'switch', false, true).run().buy('horn-low', 15).session('2026-01-02').attempt('said', 'switch', true, true).run();
    const shuffled = [...l.events].reverse().map((e) => ({ ...e, clientTs: 1000 - e.deviceSeq }));
    expect(deriveState(shuffled)).toEqual(deriveState(l.events));
    expect(deriveState(l.events)).toEqual(deriveState(l.events));
  });
});

describe('sessions and the depot', () => {
  it('needs a session before the first one', () => {
    expect(depotStatus(deriveState([]), '2026-01-01')).toBe('needs-session');
  });

  it('is open while runs remain and closed once the allowed runs are done', () => {
    const l = log().session('2026-01-01', 2).run();
    expect(depotStatus(deriveState(l.events), '2026-01-01')).toBe('open');
    l.run();
    expect(depotStatus(deriveState(l.events), '2026-01-01')).toBe('closed');
  });

  it('stays closed for the rest of the date, and if the clock is set back', () => {
    const s = deriveState(log().session('2026-01-02', 1).run().events);
    expect(depotStatus(s, '2026-01-02')).toBe('closed');
    expect(depotStatus(s, '2026-01-01')).toBe('closed');
  });

  it('needs a new session on a later date, finished or not', () => {
    expect(depotStatus(deriveState(log().session('2026-01-01', 1).run().events), '2026-01-02')).toBe('needs-session');
    expect(depotStatus(deriveState(log().session('2026-01-01', 4).run().events), '2026-01-02')).toBe('needs-session');
  });

  it('uses the runs allowed when the session started', () => {
    const s = deriveState(log().session('2026-01-01', 4).run().session('2026-01-02', 2).run().events);
    expect(s.session).toEqual({ index: 1, localDate: '2026-01-02', runsAllowed: 2, runsDone: 1 });
  });
});

describe('word mastery', () => {
  it('a word nobody has seen is new', () => {
    expect(masteryOf(undefined, game)).toBe('new');
  });

  it('is recognised after first-try correct in Signal Switch in two separate sessions', () => {
    const l = log().session('2026-01-01').attempt('said', 'switch', true, true);
    expect(masteryOf(deriveState(l.events).words.said, game)).toBe('new');
    l.session('2026-01-02').attempt('said', 'switch', true, true);
    expect(masteryOf(deriveState(l.events).words.said, game)).toBe('recognised');
  });

  it('counts a word at most once per session', () => {
    const l = log().session('2026-01-01').attempt('said', 'switch', true, true).attempt('said', 'switch', true, true).attempt('said', 'switch', true, true);
    expect(deriveState(l.events).words.said.switchSessions).toBe(1);
  });

  it('gives no credit for a retry', () => {
    const l = log().session('2026-01-01').attempt('said', 'switch', true, false).attempt('said', 'switch', false, true);
    expect(deriveState(l.events).words.said.switchSessions).toBe(0);
  });

  it('is built after three clean builds in separate sessions; a crane build does not count', () => {
    const l = log();
    for (const d of ['01', '02']) l.session(`2026-01-${d}`).attempt('ship', 'switch', true, true);
    l.session('2026-01-03').hint('crane', 'ship').attempt('ship', 'crates', true, true);
    expect(deriveState(l.events).words.ship.cratesSessions).toBe(0);
    for (const d of ['04', '05']) l.session(`2026-01-${d}`).attempt('ship', 'crates', true, true);
    expect(masteryOf(deriveState(l.events).words.ship, game)).toBe('recognised');
    l.session('2026-01-06').attempt('ship', 'crates', true, true);
    expect(masteryOf(deriveState(l.events).words.ship, game)).toBe('built');
  });

  it('hearing the word again does not block a build from counting', () => {
    const l = log().session('2026-01-01').hint('hear-word', 'ship').attempt('ship', 'crates', true, true);
    expect(deriveState(l.events).words.ship.cratesSessions).toBe(1);
  });
});

describe('missed words', () => {
  it('a first-try miss is queued and stays queued after the retry succeeds', () => {
    const l = log().session('2026-01-01').attempt('said', 'switch', true, false).attempt('said', 'switch', false, true);
    expect(deriveState(l.events).missed).toEqual(['said']);
  });

  it('leaves the queue when it is next answered right first try', () => {
    const l = log().session('2026-01-01').attempt('said', 'switch', true, false).attempt('said', 'switch', false, true).run().attempt('said', 'switch', true, true);
    expect(deriveState(l.events).missed).toEqual([]);
  });

  it('carries into the next session if the session ends first; oldest miss first', () => {
    const l = log().session('2026-01-01', 1).attempt('they', 'switch', true, false).attempt('said', 'switch', true, false).run().session('2026-01-02');
    expect(deriveState(l.events).missed).toEqual(['they', 'said']);
  });
});

describe('tricky words for the parent peek', () => {
  it('ranks by first-try misses plus hints and leaves out words with neither', () => {
    const l = log().session('2026-01-01').attempt('ship', 'switch', true, true).attempt('said', 'switch', true, false).hint('hear-word', 'said').hint('hear-word', 'they');
    expect(trickyWords(deriveState(l.events))).toEqual([
      { word: 'said', hints: 1, firstTryMisses: 1 },
      { word: 'they', hints: 1, firstTryMisses: 0 },
    ]);
  });
});

describe('milestones and routes from the map pack', () => {
  const first = map.milestones[0];

  it('nothing is unlocked at zero miles and locked routes are not open', () => {
    expect(unlockedMilestones(0, map)).toEqual([]);
    expect(openRoutes(0, map).every((r) => r.unlockedBy === undefined)).toBe(true);
    expect(openRoutes(0, map).length).toBeGreaterThan(0);
    expect(nextMilestone(0, map)).toEqual(first);
  });

  it('a milestone unlocks exactly at its threshold and opens its routes', () => {
    expect(unlockedMilestones(first.milesPerChild - 1, map)).toEqual([]);
    expect(unlockedMilestones(first.milesPerChild, map)).toEqual([first]);
    const opened = openRoutes(first.milesPerChild, map).filter((r) => r.unlockedBy === first.id);
    expect(opened.length).toBe(map.routes.filter((r) => r.unlockedBy === first.id).length);
  });

  it('everything is open past the last threshold', () => {
    const top = Math.max(...map.milestones.map((m) => m.milesPerChild));
    expect(openRoutes(top, map).length).toBe(map.routes.length);
    expect(nextMilestone(top, map)).toBeUndefined();
  });
});
