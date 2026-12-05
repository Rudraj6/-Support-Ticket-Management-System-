function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pagination(query) {
  const page = Math.min(1_000_000, Math.max(1, Number.parseInt(query.page, 10) || 1));
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const allowedSorts = ['createdAt', 'updatedAt', 'title', 'priority', 'status'];
  const sortField = allowedSorts.includes(query.sort) ? query.sort : 'createdAt';
  const direction = query.order === 'asc' ? 1 : -1;
  return { page, limit, skip: (page - 1) * limit, sort: { [sortField]: direction } };
}

module.exports = { escapeRegex, pagination };
