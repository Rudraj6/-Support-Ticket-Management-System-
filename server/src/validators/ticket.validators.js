const { body, param, query } = require('express-validator');

const id = param('id')
  .custom((value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value))
  .withMessage('Ticket id must be a valid identifier.');
const create = [
  body()
    .custom((value) => value && typeof value === 'object' && !Array.isArray(value))
    .withMessage('Request body must be a JSON object.'),
  body('title')
    .isString()
    .trim()
    .isLength({ min: 5, max: 120 })
    .withMessage('Title must be between 5 and 120 characters.'),
  body('description')
    .isString()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters.'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be Low, Medium or High.'),
  body()
    .custom(
      (value) =>
        !['role', 'status', 'createdBy', 'createdAt', 'updatedAt'].some((key) =>
          Object.hasOwn(value, key),
        ),
    )
    .withMessage('Protected fields cannot be supplied.'),
];
const update = [
  id,
  body()
    .custom((value) => value && typeof value === 'object' && !Array.isArray(value))
    .withMessage('Request body must be a JSON object.'),
  body()
    .custom((value) => Object.keys(value).length > 0)
    .withMessage('Provide at least one field to update.'),
  body('title')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 5, max: 120 })
    .withMessage('Title must be between 5 and 120 characters.'),
  body('description')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters.'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be Low, Medium or High.'),
  body()
    .custom(
      (value) =>
        !Object.keys(value).some((key) => !['title', 'description', 'priority'].includes(key)),
    )
    .withMessage('Only title, description and priority can be updated.'),
];
const list = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(['Open', 'In Progress', 'Resolved'])
    .withMessage('Invalid status filter.'),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Invalid priority filter.'),
  query('search')
    .optional({ values: 'falsy' })
    .isLength({ max: 100 })
    .withMessage('Search must be 100 characters or fewer.'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive number.'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50.'),
  query('sort')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'title', 'priority', 'status'])
    .withMessage('Invalid sort field.'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc.'),
];
const status = [
  id,
  body()
    .custom((value) => value && typeof value === 'object' && !Array.isArray(value))
    .withMessage('Request body must be a JSON object.'),
  body('status')
    .isIn(['Open', 'In Progress', 'Resolved'])
    .withMessage('Status must be Open, In Progress or Resolved.'),
  body()
    .custom((value) => Object.keys(value || {}).every((key) => key === 'status'))
    .withMessage('Only status can be updated.'),
];

module.exports = { id, create, update, list, status };
