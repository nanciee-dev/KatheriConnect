import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const axiosClient = axios.create({ baseURL });

// Attach the JWT (issued by user-service, stored after login) to every request.
// The API Gateway validates it and forwards X-User-Id / X-User-Role downstream.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('kaithari_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token has expired/is invalid, the gateway returns 401 - bounce to login.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('kaithari_token');
      localStorage.removeItem('kaithari_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
