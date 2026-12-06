import { loadPacks, type Packs } from './packs/load';

function tryLoad(): { packs: Packs } | { error: string } {
  try {
    return { packs: loadPacks() };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

const loaded = tryLoad();

// Placeholder until the map screen (step 3): shows that the bundled packs load and validate.
export function App() {
  if ('error' in loaded) return <pre style={{ fontSize: 20, whiteSpace: 'pre-wrap', padding: 24 }}>{loaded.error}</pre>;
  const { map, game, words } = loaded.packs;
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', fontSize: 24, padding: 24 }}>
      <p>{map.name}</p>
      <p>
        {map.nodes.length} · {map.routes.length} · {game.shop.items.length} · {words.map((w) => w.label).join(', ')}
      </p>
    </main>
  );
}
