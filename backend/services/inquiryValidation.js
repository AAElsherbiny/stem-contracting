const servicesService = require('./servicesService');

function normalize(input = {}) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const readText = (value) => (typeof value === 'string' ? value.trim() : '');
  return {
    name: readText(source.name),
    email: readText(source.email),
    phone: readText(source.phone),
    serviceType: readText(source.serviceType),
    message: readText(source.message),
  };
}

async function validate({ name, email, phone, serviceType, message }) {
  const errors = {};
  if (name.length < 2) errors.name = 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Please enter a valid email, for example name@company.com.';
  if (phone.replace(/\D/g, '').length < 8) errors.phone = 'Please enter a valid phone number.';
  if (!(await servicesService.hasName(serviceType))) errors.serviceType = 'Please choose a service from the list.';
  if (message.length < 10) errors.message = 'Please write at least 10 characters.';
  return errors;
}

module.exports = { normalize, validate };
