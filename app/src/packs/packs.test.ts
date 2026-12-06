import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPacks } from './load';
import type { MapPack, WordPack } from './types';
import { crossPackErrors, validateGamePack, validateMapPack, validateWordPack } from './validate';

const seedDir = join(__dirname, '../../../packs/seed');
const read = (name: string): unknown => JSON.parse(readFileSync(join(seedDir, name), 'utf8'));
const seedNames = readdirSync(seedDir).filter((f) => f.endsWith('.json'));

function firstOf(suffix: string): unknown {
  const name = seedNames.find((f) => f.endsWith(suffix));
  if (!name) throw new Error(`no ${suffix} file in packs/seed`);
  return read(name);
}

describe('every file in packs/seed', () => {
  it.each(seedNames)('%s is a valid pack', (name) => {
    const data = read(name);
    const result = name.endsWith('.map.json')
      ? validateMapPack(data)
      : name.endsWith('.words.json')
        ? validateWordPack(data)
        : name.endsWith('.game.json')
          ? validateGamePack(data)
          : { ok: false as const, errors: ['file name must end in .map.json, .words.json or .game.json'] };
    expect(result.ok ? [] : result.errors).toEqual([]);
  });

  it('loads together as one map, one game pack and at least one word pack', () => {
    const files = Object.fromEntries(seedNames.map((n) => [n, read(n)]));
    const packs = loadPacks(files);
    expect(crossPackErrors(packs.map, packs.game)).toEqual([]);
    expect(packs.words.length).toBeGreaterThan(0);
  });
});

describe('rules beyond the schema', () => {
  const errorsOf = (r: { ok: boolean; errors?: string[] }) => r.errors ?? [];

  it('rejects a route to a node that does not exist', () => {
    const map = firstOf('.map.json') as MapPack;
    const broken = { ...map, routes: [{ ...map.routes[0], to: 'nowhere' }, ...map.routes.slice(1)] };
    expect(errorsOf(validateMapPack(broken)).join()).toContain('unknown node "nowhere"');
  });

  it('rejects a map with no headquarters', () => {
    const map = firstOf('.map.json') as MapPack;
    const broken = { ...map, nodes: map.nodes.map((n) => ({ ...n, role: 'station' })) };
    expect(errorsOf(validateMapPack(broken)).join()).toContain('exactly one headquarters');
  });

  it('rejects chunks that do not join to the word', () => {
    const pack = firstOf('.words.json') as WordPack;
    const broken = { ...pack, words: [{ ...pack.words[0], chunks: ['x'] }] };
    expect(errorsOf(validateWordPack(broken)).join()).toContain('chunks join to');
  });

  it('rejects a sentence that does not contain the word', () => {
    const pack = firstOf('.words.json') as WordPack;
    const broken = { ...pack, words: [{ ...pack.words[0], sentence: 'Nothing here.' }] };
    expect(errorsOf(validateWordPack(broken)).join()).toContain('does not contain the word');
  });

  it('rejects a schema violation', () => {
    expect(validateMapPack({ schemaVersion: 2 }).ok).toBe(false);
    expect(validateGamePack({}).ok).toBe(false);
  });
});
