const express = require('express');
const controller = require('../controllers/contentController');
const requireAdmin = require('../middleware/requireAdmin');

const publicRouter = express.Router();
publicRouter.get('/', controller.get);

const adminRouter = express.Router();
adminRouter.use(requireAdmin);
adminRouter.put('/stats', controller.stats);
adminRouter.post('/slider', express.raw({ type: 'image/*', limit: '25mb' }), controller.sliderUpload);
adminRouter.delete('/slider/:id', controller.sliderRemove);
adminRouter.put('/story/:slot', express.raw({ type: 'image/*', limit: '25mb' }), controller.storyUpload);
adminRouter.delete('/story/:slot/:id', controller.storyRemove);
adminRouter.post('/projects', controller.projectCreate);
adminRouter.put('/projects/:slug', controller.projectUpdate);
adminRouter.delete('/projects/:slug', controller.projectDelete);
adminRouter.post('/projects/:slug/photos', express.raw({ type: 'image/*', limit: '25mb' }), controller.projectPhotoAdd);
adminRouter.delete('/projects/:slug/photos/:id', controller.projectPhotoRemove);

module.exports = { publicRouter, adminRouter };
