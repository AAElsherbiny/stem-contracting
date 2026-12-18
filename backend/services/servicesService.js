const servicesRepository = require('../repositories/servicesRepository');
const siteContentRepository = require('../repositories/siteContentRepository');

// The built-in services have number ids, but ids arrive from the admin panel as text.
const withTextId = (service) => ({ ...service, id: String(service.id ?? service.slug) });

function slugify(value) { return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'service'; }

async function list(category) {
  let services = await siteContentRepository.getServices();
  if (services === null) {
    services = servicesRepository.list();
    if (require('mongoose').connection.readyState === 1) await siteContentRepository.saveServices(services);
  }
  services = services.map(withTextId);
  if (typeof category !== 'string' || !category.trim()) return services;
  const wanted = category.trim().toLowerCase();
  return services.filter((service) => service.category.toLowerCase() === wanted);
}

async function hasName(name) {
  return (await list()).some((service) => service.name === name);
}

async function create(input) {
  const name = String(input.name || '').trim(); const category = String(input.category || '').trim();
  if (!name || !category) throw Object.assign(new Error('Service name and category are required.'), { status: 400 });
  const items = await list();
  if (items.some((s) => s.name.toLowerCase() === name.toLowerCase())) throw Object.assign(new Error('A service with that name already exists.'), { status: 409 });
  const base = slugify(name); let slug = base; let n = 2;
  while (items.some((s) => s.id === slug || s.slug === slug)) slug = `${base}-${n++}`;
  const next = [...items, { id: slug, slug, name, category, description: String(input.description || '').trim() }];
  await siteContentRepository.saveServices(next); return next.at(-1);
}

async function update(id, input) {
  const items = await list(); const index = items.findIndex((s) => s.id === id || s.slug === id);
  if (index < 0) throw Object.assign(new Error('Service not found.'), { status: 404 });
  const name = String(input.name || '').trim(); const category = String(input.category || '').trim();
  if (!name || !category) throw Object.assign(new Error('Service name and category are required.'), { status: 400 });
  if (items.some((s, i) => i !== index && s.name.toLowerCase() === name.toLowerCase())) throw Object.assign(new Error('A service with that name already exists.'), { status: 409 });
  const oldCategory = items[index].category;
  items[index] = { ...items[index], name, category, description: String(input.description || '').trim() };
  await siteContentRepository.saveServices(items);
  if (!items.some((s) => s.category === oldCategory)) await moveCategoryPhoto(oldCategory, category);
  return items[index];
}

// Photos are stored under the category name, so a renamed category takes its photo along.
async function moveCategoryPhoto(from, to) {
  const { serviceCategoryPhotos } = await siteContentRepository.get();
  const photos = { ...serviceCategoryPhotos };
  if (!photos[from]?.length || photos[to]?.length) return;
  photos[to] = photos[from];
  delete photos[from];
  await siteContentRepository.save({ serviceCategoryPhotos: photos });
}

async function remove(id) {
  const items = await list(); const next = items.filter((s) => s.id !== id && s.slug !== id);
  if (next.length === items.length) throw Object.assign(new Error('Service not found.'), { status: 404 });
  await siteContentRepository.saveServices(next);
}

async function reorder(ids) {
  if (!Array.isArray(ids)) throw Object.assign(new Error('Service order must be an array of service IDs.'), { status: 400 });
  const items = await list();
  const requested = [...new Set(ids.map(String))];
  const byId = new Map(items.map((item) => [item.id, item]));
  const next = [...requested.filter((id) => byId.has(id)).map((id) => byId.get(id)), ...items.filter((item) => !requested.includes(item.id))];
  await siteContentRepository.saveServices(next);
  return next;
}

module.exports = { list, hasName, create, update, remove, reorder };
