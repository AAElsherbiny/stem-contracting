const { createAdminAuthService } = require('../services/adminAuthService');
const { loadConfig } = require('../config/env');

const auth = createAdminAuthService(loadConfig());

function login(req, res, next) {
  try { res.json(auth.login(req.body)); }
  catch (error) { next(error); }
}

module.exports = { login };
