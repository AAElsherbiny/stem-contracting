const express = require('express');
const inquiriesController = require('../controllers/inquiriesController');
const inquiryRateLimiter = require('../middleware/inquiryRateLimiter');
const honeypot = require('../middleware/honeypot');

const router = express.Router();

router.post('/', inquiryRateLimiter, honeypot, inquiriesController.create);

module.exports = router;
