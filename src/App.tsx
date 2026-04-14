import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Search, Download, Zap, ShieldCheck, Database, LayoutGrid, List, HardDrive, ArrowDownUp } from 'lucide-react';
import { fetchHydraGames, type HydraDownload } from './services/hydraService';
import { getGameCover } from './services/coverService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── GameCard com lazy loading de capa ───────────────────────────────────────

interface GameCardProps {
  game: HydraDownload;
  viewMode: 'grid' | 'list';
}

function GameCard({ game, viewMode }: GameCardProps) {
  const [coverUrl, setCoverUrl] = useState<string | null | undefined>(undefined);
  const [imgError, setImgError] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const fetchedRef = useRef(false);

  const fetchCover = useCallback(async () => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    const url = await getGameCover(game.title);
    setCoverUrl(url);
  }, [game.title]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { fetchCover(); observer.disconnect(); } },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchCover]);

  const showCover = coverUrl && !imgError;
  const isLoading = coverUrl === undefined;

  if (viewMode === 'list') {
    return (
      <div
        ref={cardRef}
        className="bg-hydra-card border border-hydra-border hover:border-hydra-accent/50 rounded-2xl p-4 flex items-center gap-4 transition-all group"
      >
        {/* Thumbnail pequeno */}
        <div className="w-20 h-14 rounded-xl overflow-hidden shrink-0 bg-hydra-dark relative">
          {showCover ? (
            <img src={coverUrl} alt={game.title} className="w-full h-full object-cover" onError={() => setImgError(true)} />
          ) : (
            <div className={cn("w-full h-full flex items-center justify-center", isLoading && "animate-pulse bg-hydra-border")}>
              {!isLoading && <HardDrive size={20} className="text-gray-600" />}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold leading-tight truncate group-hover:text-hydra-accent transition-colors">
            {game.title}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Database size={12} /> {game.fileSize}
            </span>
            <span className="text-hydra-border">·</span>
            <span className="flex items-center gap-1">
              <ShieldCheck size={12} /> {game.sourceName}
            </span>
          </div>
        </div>

        <a
          href={game.uris[0]}
          className="shrink-0 flex items-center gap-2 bg-hydra-dark border border-hydra-border hover:border-hydra-accent hover:text-hydra-accent px-4 py-2 rounded-xl text-sm font-medium transition-all"
        >
          <Download size={14} /> Magnet
        </a>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="bg-hydra-card border border-hydra-border hover:border-hydra-accent/50 rounded-3xl overflow-hidden transition-all group flex flex-col"
    >
      {/* Capa */}
      <div className="relative aspect-[460/215] bg-hydra-dark overflow-hidden">
        {showCover ? (
          <img
            src={coverUrl}
            alt={game.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={cn(
            "w-full h-full flex items-center justify-center",
            isLoading ? "animate-pulse bg-hydra-border" : "bg-gradient-to-br from-hydra-dark to-hydra-border"
          )}>
            {!isLoading && (
              <div className="text-center px-4">
                <HardDrive size={32} className="text-gray-600 mx-auto mb-2" />
                <p className="text-gray-600 text-xs line-clamp-2 font-medium">{game.title}</p>
              </div>
            )}
          </div>
        )}

        {/* Gradiente inferior na imagem */}
        {showCover && (
          <div className="absolute inset-0 bg-gradient-to-t from-hydra-dark/80 via-transparent to-transparent" />
        )}

        {/* Badge de fonte */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-full text-xs text-gray-300 border border-white/10">
          <ShieldCheck size={11} className="text-hydra-accent" />
          {game.sourceName}
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold leading-tight line-clamp-2 group-hover:text-hydra-accent transition-colors text-sm flex-1">
          {game.title}
        </h3>

        <div className="flex items-center justify-between mt-3">
          <span className="flex items-center gap-1.5 text-xs text-gray-500 bg-hydra-dark px-2.5 py-1 rounded-lg border border-hydra-border">
            <Database size={12} /> {game.fileSize}
          </span>

          <a
            href={game.uris[0]}
            className="flex items-center gap-1.5 bg-hydra-accent/10 border border-hydra-accent/30 hover:bg-hydra-accent hover:text-black text-hydra-accent px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
          >
            <Download size={13} /> Magnet
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── App Principal ────────────────────────────────────────────────────────────

const App = () => {
  const [games, setGames] = useState<HydraDownload[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [maxSizeGB, setMaxSizeGB] = useState<number>(100);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'size' | 'date'>('date');

  useEffect(() => {
    fetchHydraGames().then((data) => {
      setGames(data);
      setLoading(false);
    });
  }, []);

  const filteredGames = useMemo(() => {
    const maxBytes = maxSizeGB * 1024 * 1024 * 1024;
    return games
      .filter((game) => {
        const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSize = game.sizeInBytes > 0 ? game.sizeInBytes <= maxBytes : true;
        return matchesSearch && matchesSize;
      })
      .sort((a, b) => {
        if (sortBy === 'size') return a.sizeInBytes - b.sizeInBytes;
        // por data de upload mais recente (string dd-mm-yyyy, hh:mm)
        return b.uploadDate?.localeCompare(a.uploadDate ?? '') ?? 0;
      });
  }, [games, searchTerm, maxSizeGB, sortBy]);

  // Sobe pro topo toda vez que o filtro mudar
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [maxSizeGB, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-hydra-accent to-emerald-400 bg-clip-text text-transparent flex items-center gap-3">
            <Zap className="fill-hydra-accent text-hydra-accent" />
            Hydra Light
          </h1>
          <p className="text-gray-400 mt-2">Encontre os melhores jogos leves das fontes do Hydra</p>
        </div>

        <div className="flex items-center gap-4 bg-hydra-card p-1 rounded-xl border border-hydra-border">
          <button
            onClick={() => setViewMode('grid')}
            className={cn('p-2 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-hydra-border text-white' : 'text-gray-500 hover:text-gray-300')}
          >
            <LayoutGrid size={20} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn('p-2 rounded-lg transition-colors', viewMode === 'list' ? 'bg-hydra-border text-white' : 'text-gray-500 hover:text-gray-300')}
          >
            <List size={20} />
          </button>
        </div>
      </header>

      {/* Filters */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="relative group lg:col-span-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-hydra-accent transition-colors" size={20} />
          <input
            type="text"
            placeholder="Pesquisar por nome do jogo..."
            className="w-full bg-hydra-card border border-hydra-border rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-hydra-accent/20 focus:border-hydra-accent transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="bg-hydra-card border border-hydra-border rounded-2xl p-4 flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">
              Peso Máximo: {maxSizeGB}GB
            </label>
            <input
              type="range"
              min="0.5"
              max="200"
              step="1"
              value={maxSizeGB}
              onChange={(e) => setMaxSizeGB(parseFloat(e.target.value))}
              className="w-full accent-hydra-accent"
            />
          </div>
          <div className="flex gap-2">
            {[5, 10, 30, 50].map((v) => (
              <button
                key={v}
                onClick={() => setMaxSizeGB(v)}
                className={cn(
                  'px-3 py-1 rounded-lg text-xs font-medium border transition-all',
                  maxSizeGB === v
                    ? 'bg-hydra-accent text-black border-hydra-accent'
                    : 'bg-hydra-dark border-hydra-border text-gray-400 hover:border-gray-500'
                )}
              >
                {v}GB
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-12 h-12 border-4 border-hydra-accent/20 border-t-hydra-accent rounded-full animate-spin" />
          <p className="text-gray-400 animate-pulse">Sincronizando fontes do Hydra...</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Database className="text-hydra-accent" size={20} />
                <span key={filteredGames.length} className="tabular-nums">
                  {filteredGames.length}
                </span>
                <span className="text-gray-500 text-base font-normal">
                  de {games.length} jogos
                </span>
              </h2>
            </div>
            <button
              onClick={() => setSortBy(s => s === 'size' ? 'date' : 'size')}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white bg-hydra-card border border-hydra-border hover:border-hydra-accent/50 px-3 py-1.5 rounded-xl transition-all"
            >
              <ArrowDownUp size={14} />
              {sortBy === 'size' ? 'Menor tamanho' : 'Mais recentes'}
            </button>
          </div>

          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5'
                : 'flex flex-col gap-3'
            )}
          >
            {filteredGames.map((game, i) => (
              <GameCard key={`${game.title}-${i}`} game={game} viewMode={viewMode} />
            ))}
          </div>

          {filteredGames.length === 0 && (
            <div className="text-center py-20 bg-hydra-card rounded-3xl border border-hydra-border border-dashed">
              <p className="text-gray-400 text-lg">Nenhum jogo encontrado com esses filtros.</p>
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={() => { setSearchTerm(''); setMaxSizeGB(100); }}
                  className="text-hydra-accent hover:underline font-medium"
                >
                  Limpar filtros
                </button>
                <button
                  onClick={() => {
                    setLoading(true);
                    fetchHydraGames().then((data) => { setGames(data); setLoading(false); });
                  }}
                  className="flex items-center gap-2 bg-hydra-border hover:bg-hydra-border/80 px-4 py-2 rounded-xl transition-all"
                >
                  <Zap size={16} className="text-hydra-accent" /> Sincronizar Fontes
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Footer */}
      <footer className="mt-20 py-8 border-t border-hydra-border text-center text-gray-500 text-sm">
        <p>Hydra Light — Buscador de Repacks Comunitários</p>
        <p className="mt-1">Capas via CheapShark + Steam CDN · Fontes: FreeTP, Rutor</p>
      </footer>
    </div>
  );
};

export default App;
