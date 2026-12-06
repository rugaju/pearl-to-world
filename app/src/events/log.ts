import Dexie, { type Table } from 'dexie';
import type { ChildSettings } from '../packs/types';
import type { EventType, GameEvent, PayloadByType } from './types';

/** The one local record that binds this tablet to a family and a child. Written at setup. */
export interface DeviceRecord {
  key: 'device';
  familyId: string;
  deviceId: string;
  playerId: string;
  nickname: string;
  pinSalt: string;
  pinHash: string;
  wordPackId: string;
  drawing?: Blob;
  settings: ChildSettings;
}

class GameDb extends Dexie {
  events!: Table<GameEvent, string>;
  device!: Table<DeviceRecord, string>;

  constructor() {
    super('pearl-to-world');
    this.version(1).stores({ events: 'id, &deviceSeq', device: 'key' });
  }
}

export const db = new GameDb();

export function getDevice(): Promise<DeviceRecord | undefined> {
  return db.device.get('device');
}

export async function saveDevice(record: DeviceRecord): Promise<void> {
  await db.device.put(record);
}

/** Appends one immutable event. The next deviceSeq is taken inside the transaction, so it never repeats. */
export function appendEvent<T extends EventType>(type: T, payload: PayloadByType[T]): Promise<GameEvent> {
  return db.transaction('rw', db.events, db.device, async () => {
    const device = await db.device.get('device');
    if (!device) throw new Error('This tablet has not been set up yet.');
    const last = await db.events.orderBy('deviceSeq').last();
    const event = {
      id: crypto.randomUUID(),
      v: 1,
      familyId: device.familyId,
      deviceId: device.deviceId,
      deviceSeq: (last?.deviceSeq ?? 0) + 1,
      playerId: device.playerId,
      type,
      payload,
      clientTs: Date.now(),
    } as GameEvent;
    await db.events.add(event);
    return event;
  });
}

/** Every event on this tablet, in deviceSeq order. */
export function allEvents(): Promise<GameEvent[]> {
  return db.events.orderBy('deviceSeq').toArray();
}
