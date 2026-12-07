import api from './client';
export const register = (values) => api.post('/auth/register', values);
export const login = (values) => api.post('/auth/login', values);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me', { skipUnauthorized: true });
export const requestPasswordReset = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) =>
  api.post('/auth/reset-password', { token, password });
