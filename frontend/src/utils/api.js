import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000, // 30 second timeout
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('matchu_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally (token expired)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('matchu_token');
      localStorage.removeItem('matchu_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
