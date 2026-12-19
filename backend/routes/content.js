const express = require('express');
const controller = require('../controllers/contentController');
const requireAdmin = require('../middleware/requireAdmin');

const publicRouter = express.Router();
publicRouter.get('/', controller.get);

const adminRouter = express.Router();
adminRouter.use(requireAdmin);
adminRouter.get('/', controller.getAdmin);
adminRouter.put('/stats', controller.stats);
adminRouter.put('/site', controller.site);
adminRouter.post('/logo', express.raw({ type: 'image/*', limit: '25mb' }), controller.logoUpload);
adminRouter.delete('/logo/:id', controller.logoRemove);
adminRouter.post('/profile', express.raw({ type: 'application/pdf', limit: '25mb' }), controller.profileUpload);
adminRouter.delete('/profile/:id', controller.profileRemove);
adminRouter.post('/slider', express.raw({ type: 'image/*', limit: '25mb' }), controller.sliderUpload);
adminRouter.delete('/slider/:id', controller.sliderRemove);
adminRouter.put('/story/:slot', express.raw({ type: 'image/*', limit: '25mb' }), controller.storyUpload);
adminRouter.delete('/story/:slot/:id', controller.storyRemove);
adminRouter.post('/service-categories/:category/photos', express.raw({ type: 'image/*', limit: '25mb' }), controller.serviceCategoryPhotoAdd);
adminRouter.delete('/service-categories/:category/photos/:id', controller.serviceCategoryPhotoRemove);
adminRouter.post('/projects', controller.projectCreate);
adminRouter.put('/projects/:slug', controller.projectUpdate);
adminRouter.put('/projects/:slug/visibility', controller.projectVisibility);
adminRouter.delete('/projects/:slug', controller.projectDelete);
adminRouter.post('/projects/:slug/photos', express.raw({ type: 'image/*', limit: '25mb' }), controller.projectPhotoAdd);
adminRouter.delete('/projects/:slug/photos/:id', controller.projectPhotoRemove);

module.exports = { publicRouter, adminRouter };
