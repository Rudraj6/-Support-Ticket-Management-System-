import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});
let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.skipUnauthorized &&
      !error.config?.url?.includes('/auth/login')
    )
      unauthorizedHandler?.();
    return Promise.reject(error);
  },
);

export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Something went wrong.';
export const getFieldErrors = (error) => error.response?.data?.errors || [];
export default api;
