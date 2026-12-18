const crypto = require('node:crypto');
const AppError = require('../errors/AppError');

const TOKEN_TTL_SECONDS = 4 * 60 * 60;
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

function createAdminAuthService({ email, passwordHash, tokenSecret, adminConfigured, now = () => Math.floor(Date.now() / 1000) }) {
  function login(input = {}) {
    const hashIsValid = /^[^:]+:[a-f\d]{128}$/i.test(passwordHash || '');
    if (adminConfigured === false || !email || !hashIsValid || !tokenSecret || tokenSecret.length < 32) {
      throw new AppError('Admin login is not configured. Set ADMIN_EMAIL, a generated ADMIN_PASSWORD_HASH, and a 32-character ADMIN_TOKEN_SECRET in backend/.env.', 503, 'ADMIN_AUTH_NOT_CONFIGURED');
    }
    const suppliedEmail = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const rawPassword = typeof input.password === 'string' ? input.password : '';
    const suppliedPassword = rawPassword.length <= 1024 ? rawPassword : '';
    const [salt, expectedHex] = (passwordHash || '').split(':');
    const actual = crypto.scryptSync(suppliedPassword, salt || 'invalid', 64);
    const expected = /^[a-f\d]{128}$/i.test(expectedHex || '') ? Buffer.from(expectedHex, 'hex') : Buffer.alloc(64);
    const emailMatches = safeEqual(Buffer.from(suppliedEmail), Buffer.from((email || '').toLowerCase()));
    if (!emailMatches || !safeEqual(actual, expected) || !email || !tokenSecret) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }
    const payload = encode({ sub: suppliedEmail, exp: now() + TOKEN_TTL_SECONDS });
    const signature = crypto.createHmac('sha256', tokenSecret).update(payload).digest('base64url');
    return { token: `${payload}.${signature}`, expiresIn: TOKEN_TTL_SECONDS };
  }

  function verify(token) {
    if (!token || !email || !tokenSecret || tokenSecret.length < 32 || !/^[^:]+:[a-f\d]{128}$/i.test(passwordHash || '')) return false;
    const [payload, signature, extra] = token.split('.');
    if (!payload || !signature || extra) return false;
    const expected = crypto.createHmac('sha256', tokenSecret).update(payload).digest();
    let actual;
    try { actual = Buffer.from(signature, 'base64url'); } catch { return false; }
    if (!safeEqual(actual, expected)) return false;
    try {
      const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      return claims.sub === email?.toLowerCase() && claims.exp > now();
    } catch { return false; }
  }

  return { login, verify };
}

function safeEqual(a, b) {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { createAdminAuthService };
