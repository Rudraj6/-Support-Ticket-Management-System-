const express = require('express');
const validate = require('../middleware/validate');
const requireRole = require('../middleware/requireRole');
const validators = require('../validators/ticket.validators');

module.exports = (controller, auth) => {
  const router = express.Router();
  router.use(auth, requireRole('admin'));
  router.get('/stats', controller.getStats);
  router.get('/tickets', validators.list, validate, controller.getTickets);
  router.get('/tickets/:id', validators.id, validate, controller.getTicket);
  router.patch('/tickets/:id/status', validators.status, validate, controller.updateStatus);
  return router;
};
