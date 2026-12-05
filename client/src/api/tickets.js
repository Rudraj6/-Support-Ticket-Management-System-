import api from './client';
export const getTickets = (params) => api.get('/tickets', { params });
export const getTicket = (id) => api.get(`/tickets/${id}`);
export const createTicket = (values) => api.post('/tickets', values);
export const updateTicket = (id, values) => api.patch(`/tickets/${id}`, values);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);
export const getAdminTickets = (params) => api.get('/admin/tickets', { params });
export const getAdminTicket = (id) => api.get(`/admin/tickets/${id}`);
export const updateTicketStatus = (id, status) =>
  api.patch(`/admin/tickets/${id}/status`, { status });
export const getAdminStats = () => api.get('/admin/stats');
