const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 dias

/** Remove informações de repack do título para buscar corretamente */
function cleanTitle(title: string): string {
  return title
    .replace(/\s*[\[\(][^\]\)]*[\]\)]/g, '') // [DODI Repack], (Campaign), etc.
    .replace(/\s+v\d+[\d.a-z-]*/gi, '')      // v1.2.3, v0.6.1.75453
    .replace(/\s+b\d{4,}/gi, '')             // b19125152 (build numbers)
    .replace(/\s+by\s+\w+(\s+\w+)?/gi, '')   // by Pioneer, by FreeTP
    .replace(/[™®©]/g, '')                   // trademarks
    .replace(/\s{2,}/g, ' ')
    .trim();
}

type CacheEntry = { url: string | null; ts: number };

function readCache(key: string): string | null | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return undefined;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.ts > CACHE_TTL) {
      localStorage.removeItem(key);
      return undefined;
    }
    return entry.url; // null = sem capa; undefined = sem cache
  } catch {
    return undefined;
  }
}

function writeCache(key: string, url: string | null) {
  try {
    localStorage.setItem(key, JSON.stringify({ url, ts: Date.now() }));
  } catch {}
}

/**
 * Busca a capa de um jogo via CheapShark API (grátis, sem key, CORS habilitado).
 * Usa Steam CDN para imagens de alta qualidade quando disponível.
 */
export async function getGameCover(title: string): Promise<string | null> {
  const cleaned = cleanTitle(title);
  if (!cleaned) return null;

  const cacheKey = `hydra_cover_v2_${cleaned.toLowerCase().slice(0, 80)}`;
  const cached = readCache(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const res = await fetch(
      `https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(cleaned)}&limit=1`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const games = await res.json();
    if (!Array.isArray(games) || games.length === 0) {
      writeCache(cacheKey, null);
      return null;
    }

    const { steamAppID, thumb } = games[0];

    // Steam header image (460x215) ou thumbnail do CheapShark como fallback
    const url = steamAppID
      ? `https://cdn.akamai.steamstatic.com/steam/apps/${steamAppID}/header.jpg`
      : (thumb ?? null);

    writeCache(cacheKey, url);
    return url;
  } catch {
    writeCache(cacheKey, null);
    return null;
  }
}
