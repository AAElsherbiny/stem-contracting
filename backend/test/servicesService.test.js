const test = require('node:test');
const assert = require('node:assert/strict');
const repository = require('../repositories/siteContentRepository');
const service = require('../services/servicesService');

// Replaces the database with a plain object for one test.
function useStore(t, site = {}) {
  const store = { services: null, serviceCategoryPhotos: {}, ...site };
  t.mock.method(repository, 'getServices', async () => structuredClone(store.services));
  t.mock.method(repository, 'saveServices', async (services) => { store.services = structuredClone(services); });
  t.mock.method(repository, 'get', async () => structuredClone(store));
  t.mock.method(repository, 'save', async (patch) => { Object.assign(store, structuredClone(patch)); });
  return store;
}

const road = { id: 1, slug: 'road', name: 'Road', category: 'Civil' };
const bridge = { id: 2, slug: 'bridge', name: 'Bridge', category: 'Civil' };

test('edits, deletes and reorders built-in services, which have number ids', async (t) => {
  useStore(t);
  const ids = (await service.list()).map((item) => item.id);
  const first = (await service.list())[0];

  await service.update('1', { ...first, description: 'Changed' });
  assert.equal((await service.list())[0].description, 'Changed');

  await service.reorder([...ids].reverse());
  assert.deepEqual((await service.list()).map((item) => item.id), [...ids].reverse());

  await service.remove('1');
  assert.ok(!(await service.list()).some((item) => item.id === '1'));
});

test('inquiries accept only the current service names', async (t) => {
  useStore(t, { services: [road, bridge] });
  assert.equal(await service.hasName('Road'), true);
  await service.remove('1');
  assert.equal(await service.hasName('Road'), false);
});

test('a category photo moves once its last service has the new name', async (t) => {
  const store = useStore(t, { services: [road, bridge], serviceCategoryPhotos: { Civil: ['photo'] } });
  await service.update('1', { ...road, category: 'Infrastructure' });
  assert.deepEqual(store.serviceCategoryPhotos, { Civil: ['photo'] });
  await service.update('2', { ...bridge, category: 'Infrastructure' });
  assert.deepEqual(store.serviceCategoryPhotos, { Infrastructure: ['photo'] });
});

test('a category photo never replaces the photo of an existing category', async (t) => {
  const photos = { Civil: ['one'], Electrical: ['two'] };
  const store = useStore(t, { services: [road], serviceCategoryPhotos: photos });
  await service.update('1', { ...road, category: 'Electrical' });
  assert.deepEqual(store.serviceCategoryPhotos, photos);
});
