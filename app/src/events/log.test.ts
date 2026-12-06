import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { allEvents, appendEvent, db, saveDevice } from './log';

const device = {
  key: 'device' as const,
  familyId: 'family-1',
  deviceId: 'device-1',
  playerId: 'player-1',
  nickname: 'Rocket',
  pinSalt: 's',
  pinHash: 'h',
  wordPackId: 'sample-week',
  settings: { numberMax: 10, operations: 'both' as const, stopsPerTicket: 1, sentenceCount: 2, coinSet: [1, 5, 10], chunked: true, runsPerSession: 4 },
};

beforeEach(async () => {
  await db.events.clear();
  await db.device.clear();
});

describe('event log', () => {
  it('refuses to write before setup', async () => {
    await expect(appendEvent('SESSION_START', { localDate: '2026-01-01', runsAllowed: 4 })).rejects.toThrow('not been set up');
  });

  it('gives every event the full envelope and a strictly increasing deviceSeq, even when appended at once', async () => {
    await saveDevice(device);
    await Promise.all(
      Array.from({ length: 50 }, (_, i) => appendEvent('DISPATCH_DONE', { routeIds: ['a'], cents: i, miles: 1, firstTry: true })),
    );
    const events = await allEvents();
    expect(events.map((e) => e.deviceSeq)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    expect(new Set(events.map((e) => e.id)).size).toBe(50);
    for (const e of events) {
      expect(e).toMatchObject({ v: 1, familyId: 'family-1', deviceId: 'device-1', playerId: 'player-1', type: 'DISPATCH_DONE' });
      expect(typeof e.clientTs).toBe('number');
    }
  });
});
