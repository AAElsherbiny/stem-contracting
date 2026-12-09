const companyService = require('../services/companyService');

function get(req, res) {
  res.json(companyService.getCompany());
}

module.exports = { get };
