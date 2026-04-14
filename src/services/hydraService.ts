export interface HydraDownload {
  title: string;
  uris: string[];
  uploadDate: string;
  fileSize: string;
  sourceName: string;
  sizeInBytes: number;
}

// Fontes com CORS aberto — acessadas diretamente pelo browser (sem proxy)
const DIRECT_SOURCES = [
  {
    name: "FreeTP",
    url: "https://raw.githubusercontent.com/BadKiko/freetp-hydra-link/refs/heads/main/games.json",
  },
  {
    name: "Rutor",
    url: "https://wkeynhk.online/rutor.json",
  },
];

/** Detecta se um título contém caracteres Cirílicos (russo/ucraniano/etc.) */
const hasCyrillic = (text: string): boolean => /[\u0400-\u04FF]/.test(text);

const parseFileSize = (sizeStr: string): number => {
  if (!sizeStr) return 0;
  const match = sizeStr.trim().match(/^([\d.]+)\s*([a-zA-Z]+)$/);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  const units: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
    TB: 1024 * 1024 * 1024 * 1024,
  };
  return value * (units[unit] || 1);
};

const processSourceData = (
  data: any,
  fallbackName: string,
  allGames: HydraDownload[]
) => {
  if (data && data.downloads) {
    const sourceName = data.name || fallbackName;
    data.downloads.forEach((d: any) => {
      // Filtra jogos com títulos em russo/cirílico
      if (hasCyrillic(d.title)) return;

      allGames.push({
        ...d,
        sourceName,
        sizeInBytes: parseFileSize(d.fileSize),
      });
    });
    return true;
  }
  return false;
};

export const fetchHydraGames = async (): Promise<HydraDownload[]> => {
  const allGames: HydraDownload[] = [];

  const directPromises = DIRECT_SOURCES.map(async ({ name, url }) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!processSourceData(data, name, allGames)) {
        console.error(`Fonte ${name}: formato inesperado.`);
      }
    } catch (e) {
      console.error(`Falha ao carregar fonte ${name}:`, e);
    }
  });

  await Promise.all(directPromises);
  return allGames.sort((a, b) => a.sizeInBytes - b.sizeInBytes);
};
