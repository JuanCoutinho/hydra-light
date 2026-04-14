import { useEffect, useState, useMemo } from 'react';
import { Search, Monitor, Download, Zap, ShieldCheck, Database, LayoutGrid, List } from 'lucide-react';
import { fetchHydraGames, type HydraDownload } from './services/hydraService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const App = () => {
  const [games, setGames] = useState<HydraDownload[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [maxSizeGB, setMaxSizeGB] = useState<number>(10); // Default 10GB para mais visibilidade
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    fetchHydraGames().then((data) => {
      setGames(data);
      setLoading(false);
    });
  }, []);

  const filteredGames = useMemo(() => {
    const maxBytes = maxSizeGB * 1024 * 1024 * 1024;
    return games.filter(game => {
      const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase());
      // Se o tamanho for 0 (erro de parse), mostrar apenas se o usuário buscar especificamente
      const matchesSize = game.sizeInBytes > 0 ? game.sizeInBytes <= maxBytes : true;
      return matchesSearch && matchesSize;
    }).sort((a, b) => a.sizeInBytes - b.sizeInBytes);
  }, [games, searchTerm, maxSizeGB]);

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
            className={cn("p-2 rounded-lg transition-colors", viewMode === 'grid' ? "bg-hydra-border text-white" : "text-gray-500 hover:text-gray-300")}
          >
            <LayoutGrid size={20} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={cn("p-2 rounded-lg transition-colors", viewMode === 'list' ? "bg-hydra-border text-white" : "text-gray-500 hover:text-gray-300")}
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
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Peso Máximo: {maxSizeGB}GB</label>
            <input 
              type="range" 
              min="0.5" 
              max="20" 
              step="0.5"
              value={maxSizeGB}
              onChange={(e) => setMaxSizeGB(parseFloat(e.target.value))}
              className="w-full accent-hydra-accent"
            />
          </div>
          <div className="flex gap-2">
             {[1, 2, 5].map(v => (
               <button 
                key={v}
                onClick={() => setMaxSizeGB(v)}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-medium border transition-all",
                  maxSizeGB === v ? "bg-hydra-accent text-black border-hydra-accent" : "bg-hydra-dark border-hydra-border text-gray-400 hover:border-gray-500"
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
          <div className="w-12 h-12 border-4 border-hydra-accent/20 border-t-hydra-accent rounded-full animate-spin"></div>
          <p className="text-gray-400 animate-pulse">Sincronizando fontes do Hydra...</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Database className="text-hydra-accent" size={20} />
              {filteredGames.length} Jogos Encontrados
            </h2>
          </div>

          <div className={cn(
            viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" 
              : "flex flex-col gap-3"
          )}>
            {filteredGames.map((game, i) => (
              <div 
                key={`${game.title}-${i}`} 
                className={cn(
                  "bg-hydra-card border border-hydra-border hover:border-hydra-accent/40 transition-all group",
                  viewMode === 'grid' ? "p-6 rounded-3xl" : "p-4 rounded-2xl flex items-center justify-between gap-4"
                )}
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="p-3 bg-hydra-dark rounded-2xl text-hydra-accent group-hover:bg-hydra-accent group-hover:text-black transition-colors shrink-0">
                    <Monitor size={24} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-lg leading-tight truncate pr-4 group-hover:text-hydra-accent transition-colors">
                      {game.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5 bg-hydra-dark px-2.5 py-0.5 rounded-full border border-hydra-border">
                        <Database size={14} /> {game.fileSize}
                      </span>
                      <span className="flex items-center gap-1.5 bg-hydra-dark px-2.5 py-0.5 rounded-full border border-hydra-border">
                        <ShieldCheck size={14} /> {game.sourceName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={cn(
                  "flex items-center gap-3",
                  viewMode === 'grid' ? "mt-6" : ""
                )}>
                  <a 
                    href={game.uris[0]} 
                    className="flex-1 bg-hydra-dark border border-hydra-border hover:border-hydra-accent hover:text-hydra-accent px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all group/btn"
                  >
                    <Download size={18} className="group-hover/btn:animate-bounce" />
                    Magnet
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filteredGames.length === 0 && (
            <div className="text-center py-20 bg-hydra-card rounded-3xl border border-hydra-border border-dashed">
              <p className="text-gray-400 text-lg">Nenhum jogo encontrado com esses filtros.</p>
              <div className="flex justify-center gap-4 mt-4">
                <button 
                  onClick={() => {setSearchTerm(''); setMaxSizeGB(20);}}
                  className="text-hydra-accent hover:underline font-medium"
                >
                  Limpar filtros
                </button>
                <button 
                  onClick={() => {
                    setLoading(true);
                    fetchHydraGames().then(data => {
                      setGames(data);
                      setLoading(false);
                    });
                  }}
                  className="flex items-center gap-2 bg-hydra-border hover:bg-hydra-border/80 px-4 py-2 rounded-xl transition-all"
                >
                  <Zap size={16} className="text-hydra-accent" />
                  Sincronizar Fontes
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Footer */}
      <footer className="mt-20 py-8 border-t border-hydra-border text-center text-gray-500 text-sm">
        <p>Hydra Light - Buscador de Repacks Comunitários</p>
        <p className="mt-1">Dados providos por hydralinks.cloud</p>
      </footer>
    </div>
  );
};

export default App;
