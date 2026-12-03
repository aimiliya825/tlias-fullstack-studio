import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = Number(process.env.PORT || 4175);
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg']);
const assetCache = new Map();

function loadAsset(relPath, absPath) {
  const ext = path.extname(absPath).toLowerCase();
  const raw = fs.readFileSync(absPath);
  const etag = '"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16) + '"';
  const canCompress = COMPRESSIBLE.has(ext) && raw.length >= 1024;
  const gzip = canCompress ? zlib.gzipSync(raw, { level: 6 }) : null;
  const br = canCompress
    ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })
    : null;

  assetCache.set(relPath, {
    contentType: MIME_TYPES[ext] || 'application/octet-stream',
    etag,
    raw,
    gzip,
    br
  });
}

function preloadDir(dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'server.mjs') continue;
    const abs = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) preloadDir(abs, rel);
    else if (entry.isFile()) loadAsset(rel, abs);
  }
}

preloadDir(__dirname);

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const urlPath = (req.url || '/').split('?')[0];
  let key = path.posix.normalize(urlPath.replace(/\\/g, '/')).replace(/^\/+/, '');
  if (!key || key === '.') key = 'index.html';

  const asset = assetCache.get(key);
  if (!asset) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  if (req.headers['if-none-match'] === asset.etag) {
    res.writeHead(304, { ETag: asset.etag, Vary: 'Accept-Encoding' });
    res.end();
    return;
  }

  const ae = req.headers['accept-encoding'] || '';
  let body = asset.raw;
  let encoding = null;
  if (asset.br && ae.includes('br')) {
    body = asset.br;
    encoding = 'br';
  } else if (asset.gzip && ae.includes('gzip')) {
    body = asset.gzip;
    encoding = 'gzip';
  }

  const headers = {
    'Content-Type': asset.contentType,
    'Content-Length': body.length,
    ETag: asset.etag,
    'Cache-Control': 'public, max-age=0, must-revalidate',
    Vary: 'Accept-Encoding'
  };
  if (encoding) headers['Content-Encoding'] = encoding;

  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
});

function startListen(port) {
  server.once('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      startListen(port + 1);
    } else {
      throw err;
    }
  });
  server.listen({ port, host: '127.0.0.1', exclusive: true }, () => {
    console.log(`Tlias FullStack Studio (${assetCache.size} assets cached) running at http://127.0.0.1:${port}`);
  });
}

startListen(DEFAULT_PORT);
