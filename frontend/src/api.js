import axios from 'axios';

export const liveEnabled = import.meta.env.DEV || Boolean(import.meta.env.VITE_API_BASE_URL);
const baseURL = (import.meta.env.VITE_API_BASE_URL || '/api/').replace(/\/?$/, '/');
const api = axios.create({ baseURL, timeout: 120000 });
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('codelens_access');
  if (token) config.headers.Authorization = 'Bearer '+token;
  return config;
});
export function clearSession() { sessionStorage.removeItem('codelens_access'); }
export default api;
