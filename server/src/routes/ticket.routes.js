const express = require('express');
const validate = require('../middleware/validate');
const validators = require('../validators/ticket.validators');

module.exports = (controller, auth) => {
  const router = express.Router();
  router.use(auth);
  router
    .route('/')
    .get(validators.list, validate, controller.getMyTickets)
    .post(validators.create, validate, controller.createTicket);
  router
    .route('/:id')
    .get(validators.id, validate, controller.getTicket)
    .patch(validators.update, validate, controller.updateTicket)
    .delete(validators.id, validate, controller.deleteTicket);
  return router;
};
