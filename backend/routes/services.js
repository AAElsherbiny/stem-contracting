const express = require('express');
const servicesController = require('../controllers/servicesController');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

router.get('/', servicesController.list);
router.post('/', requireAdmin, servicesController.create);
router.put('/order', requireAdmin, servicesController.reorder);
router.put('/:id', requireAdmin, servicesController.update);
router.delete('/:id', requireAdmin, servicesController.remove);

module.exports = router;
