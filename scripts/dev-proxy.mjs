/**
 * Proxy local de desenvolvimento para contornar o Cloudflare do hydralinks.cloud.
 * Lê o cookie cf_clearance do Firefox e usa nas requisições.
 *
 * Uso: node scripts/dev-proxy.mjs
 * Ou:  npm run proxy
 */
import http from 'http';
import https from 'https';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import zlib from 'zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3002;

// Cache em memória: { [source]: { data, timestamp } }
const cache = new Map();
const CACHE_TTL = 60 * 60 * 1000; // 1 hora

function getCfClearanceCookie() {
  try {
    const scriptPath = path.join(__dirname, 'get-cf-cookie.py');
    const result = execSync(`python3 "${scriptPath}"`, { timeout: 5000 }).toString().trim();
    return result || null;
  } catch {
    return null;
  }
}

function fetchSource(source, cfClearance) {
  return new Promise((resolve, reject) => {
    const url = `https://hydralinks.cloud/sources/${source}.json`;

    const headers = {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:135.0) Gecko/20100101 Firefox/135.0',
      'Accept': 'application/json, text/plain, */*',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      'Accept-Encoding': 'gzip, deflate, br',
      'Referer': 'https://hydralinks.cloud/',
      'Sec-Fetch-Dest': 'empty',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Site': 'same-origin',
      'Connection': 'keep-alive',
    };

    if (cfClearance) {
      headers['Cookie'] = `cf_clearance=${cfClearance}`;
    }

    const req = https.get(url, { headers }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const encoding = res.headers['content-encoding'];

        const decompress = encoding === 'gzip'
          ? zlib.gunzip
          : encoding === 'br'
          ? zlib.brotliDecompress
          : encoding === 'deflate'
          ? zlib.inflate
          : null;

        if (decompress) {
          decompress(buffer, (err, decoded) => {
            if (err) return reject(err);
            resolve({ status: res.statusCode, body: decoded.toString('utf8') });
          });
        } else {
          resolve({ status: res.statusCode, body: buffer.toString('utf8') });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
  });
}

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Route: /api/hydra?source=fitgirl
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const source = urlObj.searchParams.get('source');

  if (!source) {
    res.writeHead(400);
    res.end(JSON.stringify({ error: 'source param required' }));
    return;
  }

  // Check cache
  const cached = cache.get(source);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log(`[CACHE] ${source}`);
    res.writeHead(200);
    res.end(cached.data);
    return;
  }

  const cfClearance = getCfClearanceCookie();
  if (cfClearance) {
    console.log(`[PROXY] ${source} (cf_clearance: ${cfClearance.slice(0, 20)}...)`);
  } else {
    console.log(`[PROXY] ${source} (sem cookie CF — pode falhar!)`);
    console.log('  → Abra https://hydralinks.cloud no Firefox para obter o cookie.');
  }

  try {
    const { status, body } = await fetchSource(source, cfClearance);

    if (status === 200) {
      // Validate it's actual JSON (not a CF challenge HTML page)
      JSON.parse(body);
      cache.set(source, { data: body, timestamp: Date.now() });
      res.writeHead(200);
      res.end(body);
      console.log(`[OK] ${source}`);
    } else {
      console.error(`[FAIL] ${source} → HTTP ${status}`);
      res.writeHead(status);
      res.end(JSON.stringify({ error: `HTTP ${status} from hydralinks.cloud` }));
    }
  } catch (e) {
    console.error(`[ERROR] ${source} → ${e.message}`);
    res.writeHead(500);
    res.end(JSON.stringify({ error: e.message }));
  }
});

server.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   Hydra Light — Dev Proxy CF             ║');
  console.log(`║   Rodando em http://localhost:${PORT}       ║`);
  console.log('╚══════════════════════════════════════════╝');
  console.log('');

  const cookie = getCfClearanceCookie();
  if (cookie) {
    console.log(`✅ Cookie cf_clearance encontrado no Firefox!`);
    console.log(`   ${cookie.slice(0, 40)}...`);
  } else {
    console.log('⚠️  Cookie cf_clearance NÃO encontrado.');
    console.log('   Abra https://hydralinks.cloud/sources/dodi.json no Firefox');
    console.log('   (passa pelo check do Cloudflare automaticamente)');
    console.log('   Depois reinicie este proxy.');
  }
  console.log('');
});
