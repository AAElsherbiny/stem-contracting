// Serves the STEM Contracting site, API, business cards and HTTPS from one process.
const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { createRequire } = require('module');

const dir = (...p) => path.join(__dirname, ...p);
const backend = createRequire(dir('backend', 'index.js'));
backend('dotenv').config({ path: dir('backend', '.env') });

const express = backend('express');
const compression = backend('compression');
const { loadConfig } = backend('./config/env');
const connectDB = backend('./config/db');
const { createApp } = backend('./app');
const { renewIfNeeded } = require('./certificate');

const HTTP_PORT = Number(process.env.HTTP_PORT || 80);
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 443);
const ACME_PORT = Number(process.env.ACME_PORT || 8880);
const HOST = 'www.stem-contracting.com';
const CERT = dir('ssl', 'stem-contracting.com-chain.pem');
const KEY = dir('ssl', 'stem-contracting.com-key.pem');

const config = loadConfig();
const api = createApp({ allowedOrigins: config.allowedOrigins, trustProxy: false });

const app = express();
app.disable('x-powered-by');
app.use(compression());
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  next();
});
// The frontend calls /backend-api/*, which maps to the backend's /api/*.
app.use((req, res, next) => {
  if (/^\/backend-api(?=\/|$)/.test(req.url)) req.url = req.url.replace('/backend-api', '/api');
  next();
});
app.get('/card/:slug', (req, res, next) => {
  if (!/^[a-z0-9-]+$/i.test(req.params.slug)) return next();
  res.sendFile(`${req.params.slug.toLowerCase()}.html`, { root: dir('cards') }, (err) => {
    if (err && !res.headersSent) res.status(404).send('Business card not found');
  });
});
// Built files get a new name whenever they change, so browsers can keep them.
app.use('/assets', express.static(dir('site', 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(dir('site')));
app.use(api);
app.use(express.static(dir('card-assets')));
app.use('/api', (req, res) => res.status(404).json({ success: false, message: 'Not found' }));
app.use((req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || path.extname(req.path)) return next();
  res.sendFile('index.html', { root: dir('site') });
});
app.use((req, res) => res.status(404).send('Not found'));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(err.status || 500).send('Something went wrong');
});

// Port 80: pass Let's Encrypt checks to certificate.js, redirect everything else.
http.createServer((req, res) => {
  if (req.url.startsWith('/.well-known/acme-challenge/')) {
    const upstream = http.request(
      { host: '127.0.0.1', port: ACME_PORT, path: req.url, method: req.method, headers: req.headers },
      (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); },
    );
    upstream.on('error', () => { if (!res.headersSent) res.writeHead(404); res.end(); });
    req.pipe(upstream);
    return;
  }
  res.writeHead(301, { Location: `https://${HOST}${req.url.startsWith('/') ? req.url : '/'}` });
  res.end();
}).listen(HTTP_PORT, () => console.log(`HTTP on ${HTTP_PORT}`));

const readCert = () => ({ key: fs.readFileSync(KEY), cert: fs.readFileSync(CERT) });
const stamp = () => `${fs.statSync(CERT).mtimeMs}-${fs.statSync(KEY).mtimeMs}`;
let loaded = stamp();
const server = https.createServer(readCert(), app);
server.listen(HTTPS_PORT, () => console.log(`HTTPS on ${HTTPS_PORT}`));

// Pick up renewed certificates without a restart.
setInterval(() => {
  try {
    const current = stamp();
    if (current === loaded) return;
    server.setSecureContext(readCert());
    loaded = current;
    console.log('Certificate reloaded');
  } catch (err) {
    console.error('Certificate reload failed, will retry:', err.message);
  }
}, 60000).unref();

// Renew the certificate when it has less than 30 days left: checked after startup, then twice a day.
const checkCertificate = () => renewIfNeeded().catch((err) => console.error('Certificate renewal failed, will retry:', err.message));
if (process.env.AUTO_RENEW === '1') {
  setTimeout(checkCertificate, 60000).unref();
  setInterval(checkCertificate, 12 * 60 * 60 * 1000).unref();
}

(async () => {
  if (!config.mongodbUri) return console.warn('MONGODB_URI is not set');
  for (let delay = 1000; ; delay = Math.min(delay * 2, 30000)) {
    try { await connectDB(); return console.log('Database connected'); }
    catch (err) {
      console.error('Database connection failed, retrying:', err.message);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
})();
