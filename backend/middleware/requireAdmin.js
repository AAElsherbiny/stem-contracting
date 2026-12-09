const { createAdminAuthService } = require('../services/adminAuthService');
const auth = createAdminAuthService({
  email: process.env.ADMIN_EMAIL,
  passwordHash: process.env.ADMIN_PASSWORD_HASH,
  tokenSecret: process.env.ADMIN_TOKEN_SECRET,
});

function requireAdmin(req, res, next) {
  const match = /^Bearer\s+(.+)$/i.exec(req.get('authorization') || '');
  if (!match || !auth.verify(match[1])) {
    return res.status(401).json({ success: false, message: 'Admin sign-in is required.' });
  }
  next();
}

module.exports = requireAdmin;
