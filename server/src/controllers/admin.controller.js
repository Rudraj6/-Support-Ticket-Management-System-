const Ticket = require('../models/Ticket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { pagination } = require('../utils/query');
const { listQuery } = require('./ticket.controller');

const getTickets = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const filter = listQuery(req.query);
  const [tickets, total] = await Promise.all([
    Ticket.find(filter).populate('createdBy', 'name email').sort(sort).skip(skip).limit(limit),
    Ticket.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: { tickets, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
});

const getTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate('createdBy', 'name email');
  if (!ticket) throw new ApiError(404, 'Ticket not found.');
  res.json({ success: true, data: { ticket } });
});

const updateStatus = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, 'Ticket not found.');
  ticket.status = req.body.status;
  await ticket.save();
  await ticket.populate('createdBy', 'name email');
  res.json({ success: true, data: { ticket } });
});

const getStats = asyncHandler(async (req, res) => {
  const rows = await Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = { Open: 0, 'In Progress': 0, Resolved: 0, total: 0 };
  for (const row of rows) {
    stats[row._id] = row.count;
    stats.total += row.count;
  }
  res.json({ success: true, data: { stats } });
});

module.exports = { getTickets, getTicket, updateStatus, getStats };
