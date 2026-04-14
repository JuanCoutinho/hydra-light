import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { source } = req.query;

  if (!source) {
    return res.status(400).json({ error: 'Source is required' });
  }

  // Lista de mirrors para o backend tentar
  const urls = [
    `https://hydralinks.cloud/sources/${source}.json`,
    `https://hydra-links.pages.dev/sources/${source}.json`,
    `https://raw.githubusercontent.com/hydralauncher/hydra-sources/main/sources/${source}.json`
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Hydra-Light-App' }
      });

      if (response.ok) {
        const data = await response.json();
        res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Content-Type', 'application/json');
        return res.status(200).json(data);
      }
    } catch (e) {
      continue;
    }
  }

  return res.status(404).json({ error: 'Não foi possível buscar os dados de nenhuma fonte.' });
}
