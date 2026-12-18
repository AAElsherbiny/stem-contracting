const AppError = require('../errors/AppError');

function loadConfig(env = process.env) {
  const port = env.PORT === undefined || env.PORT === '' ? 5000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new AppError('PORT must be an integer between 1 and 65535.', 500, 'INVALID_CONFIGURATION');
  }

  const trustProxy = env.TRUST_PROXY === undefined || env.TRUST_PROXY === '' ? '0' : env.TRUST_PROXY;
  if (!['0', '1'].includes(trustProxy)) {
    throw new AppError('TRUST_PROXY must be 0 or 1.', 500, 'INVALID_CONFIGURATION');
  }

  const origins = (env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (origins.length === 0 || origins.some((origin) => !isHttpOrigin(origin))) {
    throw new AppError('CLIENT_ORIGIN must contain one or more valid HTTP or HTTPS origins.', 500, 'INVALID_CONFIGURATION');
  }

  const mailFields = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'COMPANY_EMAIL'];
  const hasMailConfiguration = mailFields.some((key) => Boolean(env[key]?.trim()));
  if (hasMailConfiguration) {
    const missing = mailFields.filter((key) => !env[key]?.trim());
    const smtpPort = Number(env.SMTP_PORT);
    if (missing.length || !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
      throw new AppError(`Email configuration is incomplete. Set ${[...missing, ...(!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535 ? ['SMTP_PORT'] : [])].join(', ')}.`, 500, 'INVALID_CONFIGURATION');
    }
  }

  const adminHashPattern = /^[^:]+:[a-f\d]{128}$/i;
  const adminFields = ['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'ADMIN_TOKEN_SECRET'];
  const adminConfigured = adminFields.every((key) => Boolean(env[key]?.trim())) &&
    adminHashPattern.test(env.ADMIN_PASSWORD_HASH || '') && (env.ADMIN_TOKEN_SECRET || '').length >= 32;

  return {
    port,
    trustProxy: trustProxy === '1',
    allowedOrigins: origins,
    mongodbUri: env.MONGODB_URI?.trim() || '',
    email: env.ADMIN_EMAIL?.trim().toLowerCase() || '',
    passwordHash: env.ADMIN_PASSWORD_HASH?.trim() || '',
    tokenSecret: env.ADMIN_TOKEN_SECRET?.trim() || '',
    adminConfigured,
  };
}

function isHttpOrigin(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && url.origin === value.replace(/\/$/, '');
  } catch {
    return false;
  }
}

module.exports = { loadConfig };
