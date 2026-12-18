const servicesService = require('../services/servicesService');

async function list(req, res) {
  res.json(await servicesService.list(req.query.category));
}

async function create(req, res) { res.status(201).json(await servicesService.create(req.body)); }
async function update(req, res) { res.json(await servicesService.update(req.params.id, req.body)); }
async function remove(req, res) { await servicesService.remove(req.params.id); res.json({ ok: true }); }
async function reorder(req, res) { res.json(await servicesService.reorder(req.body?.ids)); }

module.exports = { list, create, update, remove, reorder };
