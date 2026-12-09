const inquiriesService = require('../services/inquiriesService');

async function create(req, res) {
  const result = await inquiriesService.submit(req.body);
  if (result.errors) return res.status(400).json({ success: false, errors: result.errors });
  res.status(201).json({
    success: true,
    message: 'Your request was received. We will contact you soon.',
  });
}

module.exports = { create };
