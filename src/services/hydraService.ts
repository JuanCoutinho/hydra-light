export interface HydraDownload {
  title: string;
  uris: string[];
  uploadDate: string;
  fileSize: string;
  sourceName: string;
  sizeInBytes: number;
}

// Lista oficial e real das fontes do Hydra
const SOURCES = ["fitgirl", "dodi", "gog", "onlinefix", "tinyrepacks", "kaoskrew", "xatab"];

const parseFileSize = (sizeStr: string): number => {
  if (!sizeStr) return 0;
  const match = sizeStr.trim().match(/^([\d.]+)\s*([a-zA-Z]+)$/);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  const units: Record<string, number> = {
    'B': 1, 'KB': 1024, 'MB': 1024 * 1024, 'GB': 1024 * 1024 * 1024, 'TB': 1024 * 1024 * 1024 * 1024
  };
  return value * (units[unit] || 1);
};

export const fetchHydraGames = async (): Promise<HydraDownload[]> => {
  const allGames: HydraDownload[] = [];
  
  // No desenvolvimento local ou Vercel, o endpoint será /api/hydra?source=...
  const fetchPromises = SOURCES.map(async (source) => {
    try {
      const response = await fetch(`/api/hydra?source=${source}`);
      if (!response.ok) return;
      const data = await response.json();
      
      if (data && data.downloads) {
        data.downloads.forEach((d: any) => {
          allGames.push({
            ...d,
            sourceName: data.name || source.toUpperCase(),
            sizeInBytes: parseFileSize(d.fileSize)
          });
        });
      }
    } catch (e) {
      console.error(`Erro ao carregar fonte ${source}:`, e);
    }
  });

  await Promise.all(fetchPromises);
  // Sort por tamanho por padrão para mostrar os masterpieces leves primeiro
  return allGames.sort((a, b) => a.sizeInBytes - b.sizeInBytes);
};
