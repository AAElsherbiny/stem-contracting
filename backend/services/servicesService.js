const servicesRepository = require('../repositories/servicesRepository');

function list(category) {
  const services = servicesRepository.list();
  if (typeof category !== 'string' || !category.trim()) return services;
  const wanted = category.trim().toLowerCase();
  return services.filter((service) => service.category.toLowerCase() === wanted);
}

function hasName(name) {
  return servicesRepository.list().some((service) => service.name === name);
}

module.exports = { list, hasName };
