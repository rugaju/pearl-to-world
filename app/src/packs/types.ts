// Hand-written from the JSON schemas in /packs. Keep in step with them.

export interface Denomination {
  value: number;
  label: string;
  kind: 'coin' | 'bill';
}

export interface MapNode {
  id: string;
  name: string;
  spokenName?: string;
  zone: string;
  role: 'headquarters' | 'station' | 'port' | 'border';
  x: number;
  y: number;
  icon?: string;
}

export interface Route {
  id: string;
  from: string;
  to: string;
  miles: number;
  terrain: 'plain' | 'lake' | 'river' | 'forest' | 'mountain' | 'savanna' | 'city' | 'sea';
  closedInSeasons?: string[];
  unlockedBy?: string;
}

export interface Cargo {
  id: string;
  name: string;
  plural: string;
  icon?: string;
  loadedAt: string[];
}

export interface Milestone {
  id: string;
  name: string;
  milesPerChild: number;
  story?: string;
}

export interface Quest {
  id: string;
  text: string;
  unlockedBy?: string;
  reward: number;
}

export interface MapPack {
  schemaVersion: 1;
  id: string;
  name: string;
  notes?: string;
  background?: string;
  money: { currency: string; minorUnitsPerMajor: number; denominations: Denomination[] };
  zones: { id: string; name: string; order: number }[];
  nodes: MapNode[];
  routes: Route[];
  cargo: Cargo[];
  seasons: { tags: { id: string; name: string }[]; byMonth: string[] };
  milestones: Milestone[];
  quests?: Quest[];
}

export interface WordEntry {
  word: string;
  sentence: string;
  lookAlikes: [string, string];
  chunks: string[];
  trickyChunks?: number[];
  spokenWord?: string;
}

export interface WordPack {
  schemaVersion: 1;
  id: string;
  label: string;
  notes?: string;
  words: WordEntry[];
}

export interface ShopItem {
  id: string;
  name: string;
  kind: 'paint' | 'horn';
  color?: string;
  hz?: number;
  minPrice: number;
  maxPrice: number;
}

/** Per-child difficulty. Stored on the device; the game pack supplies the starting values. */
export interface ChildSettings {
  numberMax: number;
  operations: 'add' | 'subtract' | 'both';
  stopsPerTicket: number;
  sentenceCount: number;
  coinSet: number[];
  chunked: boolean;
  runsPerSession: number;
}

export interface GamePack {
  schemaVersion: 1;
  id: string;
  name: string;
  notes?: string;
  payout: { perMile: number };
  rent: { amount: number };
  mastery: { recognisedSessions: number; builtSessions: number };
  shop: { items: ShopItem[] };
  defaultSettings: ChildSettings;
}
