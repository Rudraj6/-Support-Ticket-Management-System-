const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { createAuthController } = require('./controllers/auth.controller');
const ticketController = require('./controllers/ticket.controller');
const adminController = require('./controllers/admin.controller');
const createAuthRoutes = require('./routes/auth.routes');
const createTicketRoutes = require('./routes/ticket.routes');
const createAdminRoutes = require('./routes/admin.routes');
const createAuth = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

function createApp(config, options = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.clientUrl, credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());
  if (config.nodeEnv !== 'test') app.use(morgan('dev'));

  const auth = createAuth(config.jwtSecret);
  app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.use(
    '/api/auth',
    createAuthRoutes(createAuthController(config, options.sendPasswordResetEmail), auth),
  );
  app.use('/api/tickets', createTicketRoutes(ticketController, auth));
  app.use('/api/admin', createAdminRoutes(adminController, auth));

  if (config.nodeEnv === 'production') {
    const clientDist = path.resolve(__dirname, '../../client/dist');
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
