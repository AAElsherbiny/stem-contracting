const servicesService = require('../services/servicesService');

function list(req, res) {
  res.json(servicesService.list(req.query.category));
}

module.exports = { list };
