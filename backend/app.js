const express = require('express');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');
const ensureBody = require('./middleware/ensureBody');

function createApp({ allowedOrigins = ['http://localhost:5173'], trustProxy = false } = {}) {
  const app = express();

  app.set('trust proxy', trustProxy);
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());
  app.use(ensureBody);

  app.use('/api/projects', require('./routes/projects'));
  app.use('/api/services', require('./routes/services'));
  app.use('/api/inquiries', require('./routes/inquiries'));
  app.use('/api/admin/auth', require('./routes/adminAuth'));
  const contentRoutes = require('./routes/content');
  app.use('/api/content', contentRoutes.publicRouter);
  app.use('/api/admin/content', contentRoutes.adminRouter);
  app.use('/api/company', require('./routes/company'));
  app.use('/images', express.static(path.join(__dirname, 'public/images')));
  app.get('/api/media/:id', require('./controllers/contentController').media);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
