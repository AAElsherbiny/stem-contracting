// Gets and renews the site's Let's Encrypt certificate. Needs no administrator rights:
// server.js owns port 80 and forwards Let's Encrypt checks to ACME_PORT, where this listens.
// Manual use, from the production folder: node certificate.js [--force]
const { X509Certificate, createPrivateKey } = require('crypto');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { createRequire } = require('module');

const acme = createRequire(path.join(__dirname, 'backend', 'index.js'))('acme-client');

const DOMAINS = ['stem-contracting.com', 'www.stem-contracting.com'];
const SSL_DIR = process.env.SSL_DIR || path.join(__dirname, 'ssl');
const CERT = path.join(SSL_DIR, 'stem-contracting.com-chain.pem');
const KEY = path.join(SSL_DIR, 'stem-contracting.com-key.pem');
const ACME_PORT = Number(process.env.ACME_PORT || 8880);
const STAGING = process.env.ACME_STAGING === '1';
const ACCOUNT = path.join(SSL_DIR, STAGING ? 'account-staging.pem' : 'account.pem');
const RENEW_DAYS = 30;

function daysLeft() {
  try { return (new Date(new X509Certificate(fs.readFileSync(CERT)).validTo) - Date.now()) / 86400000; }
  catch { return -1; }
}

async function accountKey() {
  if (!fs.existsSync(ACCOUNT)) fs.writeFileSync(ACCOUNT, await acme.crypto.createPrivateKey(), { mode: 0o600 });
  return fs.readFileSync(ACCOUNT);
}

// Never replace a working certificate with one that is expired, incomplete or does not match its key.
function assertUsable(cert, key) {
  const x509 = new X509Certificate(cert);
  if (new Date(x509.validTo) <= new Date()) throw new Error('The new certificate is already expired.');
  if (!DOMAINS.every((domain) => x509.checkHost(domain))) throw new Error('The new certificate does not cover every domain.');
  if (!x509.checkPrivateKey(createPrivateKey(key))) throw new Error('The new certificate does not match its key.');
}

function replace(file, content) {
  fs.writeFileSync(`${file}.new`, content, { mode: 0o600 });
  if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.previous`);
  fs.renameSync(`${file}.new`, file);
}

async function order() {
  const tokens = new Map();
  const responder = http.createServer((req, res) => {
    const answer = tokens.get(req.url.split('/').pop());
    res.writeHead(answer ? 200 : 404, { 'Content-Type': 'text/plain' });
    res.end(answer);
  });
  await new Promise((resolve, reject) => {
    responder.once('error', reject);
    responder.listen(ACME_PORT, '127.0.0.1', resolve);
  });
  try {
    const client = new acme.Client({
      directoryUrl: STAGING ? acme.directory.letsencrypt.staging : acme.directory.letsencrypt.production,
      accountKey: await accountKey(),
    });
    const [key, csr] = await acme.crypto.createCsr({ commonName: DOMAINS[0], altNames: DOMAINS });
    const cert = await client.auto({
      csr,
      termsOfServiceAgreed: true,
      challengePriority: ['http-01'],
      challengeCreateFn: async (authz, challenge, answer) => { tokens.set(challenge.token, answer); },
      challengeRemoveFn: async (authz, challenge) => { tokens.delete(challenge.token); },
    });
    assertUsable(cert, key);
    replace(KEY, key);
    replace(CERT, cert);
  } finally {
    responder.close();
  }
}

// Returns true if a new certificate was saved. server.js loads it within a minute.
async function renewIfNeeded({ force = false } = {}) {
  if (!force && daysLeft() > RENEW_DAYS) return false;
  await order();
  console.log(`Certificate renewed, valid for ${Math.floor(daysLeft())} days`);
  return true;
}

module.exports = { renewIfNeeded, daysLeft };

if (require.main === module) {
  renewIfNeeded({ force: process.argv.includes('--force') })
    .then((renewed) => { if (!renewed) console.log(`No renewal needed, ${Math.floor(daysLeft())} days left`); })
    .catch((error) => { console.error('Certificate renewal failed:', error.message); process.exitCode = 1; });
}
