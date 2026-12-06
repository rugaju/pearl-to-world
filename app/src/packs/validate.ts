import Ajv2020, { type ValidateFunction } from 'ajv/dist/2020';
import gameSchema from '../../../packs/game-pack.schema.json';
import mapSchema from '../../../packs/map-pack.schema.json';
import wordSchema from '../../../packs/word-pack.schema.json';
import type { GamePack, MapPack, WordPack } from './types';

export type Validated<T> = { ok: true; pack: T } | { ok: false; errors: string[] };

const ajv = new Ajv2020({ allErrors: true });
const checkMapSchema = ajv.compile<MapPack>(mapSchema);
const checkWordSchema = ajv.compile<WordPack>(wordSchema);
const checkGameSchema = ajv.compile<GamePack>(gameSchema);

function schemaErrors(check: ValidateFunction): string[] {
  return (check.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message ?? 'is invalid'}`);
}

function duplicates(ids: string[], what: string): string[] {
  const seen = new Set<string>();
  const errors: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) errors.push(`duplicate ${what} "${id}"`);
    seen.add(id);
  }
  return errors;
}

/** Rules the map schema cannot express. */
function mapRules(map: MapPack): string[] {
  const errors: string[] = [];
  const nodes = new Set(map.nodes.map((n) => n.id));
  const zones = new Set(map.zones.map((z) => z.id));
  const milestones = new Set(map.milestones.map((m) => m.id));
  const seasons = new Set(map.seasons.tags.map((t) => t.id));

  errors.push(
    ...duplicates(map.nodes.map((n) => n.id), 'node'),
    ...duplicates(map.routes.map((r) => r.id), 'route'),
    ...duplicates(map.cargo.map((c) => c.id), 'cargo'),
    ...duplicates(map.milestones.map((m) => m.id), 'milestone'),
    ...duplicates(map.zones.map((z) => z.id), 'zone'),
    ...duplicates(map.money.denominations.map((d) => String(d.value)), 'denomination value'),
  );

  const hq = map.nodes.filter((n) => n.role === 'headquarters');
  if (hq.length !== 1) errors.push(`expected exactly one headquarters node, found ${hq.length}`);

  for (const n of map.nodes) {
    if (!zones.has(n.zone)) errors.push(`node "${n.id}" is in unknown zone "${n.zone}"`);
  }
  for (const r of map.routes) {
    if (!nodes.has(r.from)) errors.push(`route "${r.id}" starts at unknown node "${r.from}"`);
    if (!nodes.has(r.to)) errors.push(`route "${r.id}" ends at unknown node "${r.to}"`);
    if (r.from === r.to) errors.push(`route "${r.id}" joins a node to itself`);
    if (r.unlockedBy !== undefined && !milestones.has(r.unlockedBy)) {
      errors.push(`route "${r.id}" is unlocked by unknown milestone "${r.unlockedBy}"`);
    }
    for (const s of r.closedInSeasons ?? []) {
      if (!seasons.has(s)) errors.push(`route "${r.id}" closes in unknown season "${s}"`);
    }
  }
  for (const c of map.cargo) {
    for (const at of c.loadedAt) {
      if (!nodes.has(at)) errors.push(`cargo "${c.id}" is loaded at unknown node "${at}"`);
    }
  }
  for (const tag of map.seasons.byMonth) {
    if (!seasons.has(tag)) errors.push(`seasons.byMonth uses unknown season "${tag}"`);
  }
  for (const q of map.quests ?? []) {
    if (q.unlockedBy !== undefined && !milestones.has(q.unlockedBy)) {
      errors.push(`quest "${q.id}" is unlocked by unknown milestone "${q.unlockedBy}"`);
    }
  }
  for (let i = 1; i < map.milestones.length; i++) {
    if (map.milestones[i].milesPerChild < map.milestones[i - 1].milesPerChild) {
      errors.push(`milestone "${map.milestones[i].id}" has a lower threshold than the one before it`);
    }
  }
  if (hq.length === 1) {
    const startsOpen = map.routes.some((r) => r.unlockedBy === undefined && (r.from === hq[0].id || r.to === hq[0].id));
    if (!startsOpen) errors.push('no route from headquarters is open at the start');
  }
  return errors;
}

/** Rules the word schema cannot express. */
function wordRules(pack: WordPack): string[] {
  const errors: string[] = [...duplicates(pack.words.map((w) => w.word), 'word')];
  for (const w of pack.words) {
    if (w.chunks.join('') !== w.word) errors.push(`"${w.word}": chunks join to "${w.chunks.join('')}"`);
    if (!new RegExp(`\\b${w.word}\\b`, 'i').test(w.sentence)) errors.push(`"${w.word}": sentence does not contain the word`);
    if (w.lookAlikes.includes(w.word)) errors.push(`"${w.word}": a look-alike is the word itself`);
    for (const i of w.trickyChunks ?? []) {
      if (i >= w.chunks.length) errors.push(`"${w.word}": trickyChunks index ${i} is past the last chunk`);
    }
  }
  return errors;
}

/** Rules the game schema cannot express. */
function gameRules(game: GamePack): string[] {
  const errors: string[] = [...duplicates(game.shop.items.map((i) => i.id), 'shop item')];
  for (const item of game.shop.items) {
    if (item.minPrice > item.maxPrice) errors.push(`shop item "${item.id}": minPrice is above maxPrice`);
    if (item.kind === 'paint' && item.color === undefined) errors.push(`shop item "${item.id}": paint needs a color`);
    if (item.kind === 'horn' && item.hz === undefined) errors.push(`shop item "${item.id}": horn needs hz`);
  }
  return errors;
}

export function validateMapPack(data: unknown): Validated<MapPack> {
  if (!checkMapSchema(data)) return { ok: false, errors: schemaErrors(checkMapSchema) };
  const pack = data;
  const errors = mapRules(pack);
  return errors.length ? { ok: false, errors } : { ok: true, pack };
}

export function validateWordPack(data: unknown): Validated<WordPack> {
  if (!checkWordSchema(data)) return { ok: false, errors: schemaErrors(checkWordSchema) };
  const pack = data;
  const errors = wordRules(pack);
  return errors.length ? { ok: false, errors } : { ok: true, pack };
}

export function validateGamePack(data: unknown): Validated<GamePack> {
  if (!checkGameSchema(data)) return { ok: false, errors: schemaErrors(checkGameSchema) };
  const pack = data;
  const errors = gameRules(pack);
  return errors.length ? { ok: false, errors } : { ok: true, pack };
}

/** Rules that span packs: the game pack must fit the map it is played on. */
export function crossPackErrors(map: MapPack, game: GamePack): string[] {
  const values = new Set(map.money.denominations.map((d) => d.value));
  return game.defaultSettings.coinSet
    .filter((v) => !values.has(v))
    .map((v) => `game pack "${game.id}": coin ${v} is not a denomination in map pack "${map.id}"`);
}
