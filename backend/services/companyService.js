const companyRepository = require('../repositories/companyRepository');

function getCompany() {
  return companyRepository.get();
}

module.exports = { getCompany };
