const Ticket = require('../models/Ticket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex, pagination } = require('../utils/query');

function listQuery(query) {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.search && query.search.trim())
    filter.title = { $regex: escapeRegex(query.search.trim()), $options: 'i' };
  return filter;
}

const createTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.create({
    title: req.body.title,
    description: req.body.description,
    priority: req.body.priority || 'Medium',
    status: 'Open',
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, data: { ticket } });
});

const getMyTickets = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const filter = { ...listQuery(req.query), createdBy: req.user._id };
  const [tickets, total] = await Promise.all([
    Ticket.find(filter).sort(sort).skip(skip).limit(limit),
    Ticket.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: { tickets, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
});

const getTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!ticket) throw new ApiError(404, 'Ticket not found.');
  res.json({ success: true, data: { ticket } });
});

const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!ticket) throw new ApiError(404, 'Ticket not found.');
  if (ticket.status !== 'Open')
    throw new ApiError(403, 'Only tickets with Open status can be edited.');
  for (const field of ['title', 'description', 'priority'])
    if (req.body[field] !== undefined) ticket[field] = req.body[field];
  await ticket.save();
  res.json({ success: true, data: { ticket } });
});

const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!ticket) throw new ApiError(404, 'Ticket not found.');
  if (ticket.status !== 'Open')
    throw new ApiError(403, 'Only tickets with Open status can be deleted.');
  await ticket.deleteOne();
  res.json({ success: true, data: { message: 'Ticket deleted.' } });
});

module.exports = { createTicket, getMyTickets, getTicket, updateTicket, deleteTicket, listQuery };
