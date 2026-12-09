const express = require('express');
const projectsController = require('../controllers/projectsController');

const router = express.Router();

// Keep the static subroute before /:slug so it is not treated as a project slug.
router.get('/filters', projectsController.filters);
router.get('/', projectsController.list);
router.get('/:slug', projectsController.getBySlug);

module.exports = router;
