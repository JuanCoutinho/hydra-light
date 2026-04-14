export interface HydraDownload {
  title: string;
  uris: string[];
  uploadDate: string;
  fileSize: string;
  sourceName: string;
  sizeInBytes: number;
}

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
  
  const fetchPromises = SOURCES.map(async (source) => {
    // Ordem: 
    // 1. Nossa API no Vercel (evita CORS)
    // 2. Proxy CORS público (plano de emergência)
    const endpoints = [
      `/api/hydra?source=${source}`,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://hydra-links.pages.dev/sources/${source}.json`)}`
    ];

    for (const url of endpoints) {
      try {
        const response = await fetch(url);
        if (!response.ok) continue;

        const data = await response.json();
        if (data && data.downloads) {
          data.downloads.forEach((d: any) => {
            allGames.push({
              ...d,
              sourceName: data.name || source.toUpperCase(),
              sizeInBytes: parseFileSize(d.fileSize)
            });
          });
          return;
        }
      } catch (e) {
        console.warn(`Falha no endpoint ${url}`);
      }
    }
    console.error(`Fonte ${source} falhou em todos os métodos.`);
  });

  await Promise.all(fetchPromises);
  return allGames.sort((a, b) => a.sizeInBytes - b.sizeInBytes);
};
