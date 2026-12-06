// The event envelope and the six v1a payloads from docs/V1A_BRIEF.md.
// Payload names are final for v1a. Add fields only by raising the event's `v`.

export interface WordAttempt {
  word: string;
  game: 'switch' | 'crates';
  firstTry: boolean;
  correct: boolean;
  /** The sign or crate that was picked. */
  picked: string;
}

export interface HintUsed {
  kind: 'hear-word' | 'hear-sentence' | 'crane';
  word?: string;
  ticketId?: string;
}

export interface DispatchDone {
  routeIds: string[];
  /** Minor units paid to the wallet. */
  cents: number;
  miles: number;
  firstTry: boolean;
}

export interface ShopBuy {
  itemId: string;
  /** Negative: minor units taken from the wallet. */
  cents: number;
  firstTry: boolean;
}

export interface RentPaid {
  cents: number;
  calendarDay: number;
}

export interface SessionStart {
  /** Tablet local date, YYYY-MM-DD. Read only by the depot gate, never by a fold of money or mastery. */
  localDate: string;
  runsAllowed: number;
}

export interface PayloadByType {
  WORD_ATTEMPT: WordAttempt;
  HINT_USED: HintUsed;
  DISPATCH_DONE: DispatchDone;
  SHOP_BUY: ShopBuy;
  RENT_PAID: RentPaid;
  SESSION_START: SessionStart;
}

export type EventType = keyof PayloadByType;

export interface Envelope {
  id: string;
  v: number;
  familyId: string;
  deviceId: string;
  /** Strictly increasing per device. The only thing events are ordered by. */
  deviceSeq: number;
  playerId: string;
  /** Informational only. Never order or decide by it. */
  clientTs: number;
}

export type GameEvent = { [T in EventType]: Envelope & { type: T; payload: PayloadByType[T] } }[EventType];
