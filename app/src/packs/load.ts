import type { GamePack, MapPack, WordPack } from './types';
import { crossPackErrors, validateGamePack, validateMapPack, validateWordPack, type Validated } from './validate';

export interface Packs {
  map: MapPack;
  game: GamePack;
  /** One per child; setup picks which one this tablet uses. */
  words: WordPack[];
}

// Every file in packs/seed is bundled. Its kind comes from the file name: *.map.json, *.words.json, *.game.json.
const seedFiles = import.meta.glob('../../../packs/seed/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

function unwrap<T>(path: string, result: Validated<T>): T {
  if (!result.ok) throw new Error(`${path} is not a valid pack:\n  ${result.errors.join('\n  ')}`);
  return result.pack;
}

/** Validates and returns the bundled packs. Throws with a readable message if any is invalid. */
export function loadPacks(files: Record<string, unknown> = seedFiles): Packs {
  const maps: MapPack[] = [];
  const games: GamePack[] = [];
  const words: WordPack[] = [];
  for (const path of Object.keys(files).sort()) {
    if (path.endsWith('.map.json')) maps.push(unwrap(path, validateMapPack(files[path])));
    else if (path.endsWith('.game.json')) games.push(unwrap(path, validateGamePack(files[path])));
    else if (path.endsWith('.words.json')) words.push(unwrap(path, validateWordPack(files[path])));
    else throw new Error(`${path}: file name must end in .map.json, .words.json or .game.json`);
  }
  if (maps.length !== 1) throw new Error(`expected exactly one map pack in packs/seed, found ${maps.length}`);
  if (games.length !== 1) throw new Error(`expected exactly one game pack in packs/seed, found ${games.length}`);
  if (words.length === 0) throw new Error('expected at least one word pack in packs/seed');
  const cross = crossPackErrors(maps[0], games[0]);
  if (cross.length) throw new Error(cross.join('\n'));
  return { map: maps[0], game: games[0], words };
}
