const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  if (req.url.startsWith('/hydra/')) {
    const targetUrl = 'https://hydra-links.pages.dev/sources' + req.url.replace('/hydra', '');
    https.get(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res);
    }).on('error', (e) => {
      res.writeHead(500);
      res.end(e.message);
    });
  } else {
    let filePath = './dist' + (req.url === '/' ? '/index.html' : req.url);
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200);
      res.end(data);
    });
  }
});

server.listen(4000, '0.0.0.0', () => console.log('Pronto em http://localhost:4000'));
