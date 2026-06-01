import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Request interceptor — attach token
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Disable caching for all API requests to prevent stale data
  config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
  config.headers['Pragma'] = 'no-cache';
  config.headers['Expires'] = '0';
  
  return config;
});

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if account was suspended or inactive
    if (error.response?.status === 403 && (error.response?.data?.code === 'ACCOUNT_SUSPENDED' || error.response?.data?.code === 'ACCOUNT_INACTIVE')) {
      sessionStorage.removeItem('token');
      alert(error.response.data.message);
      window.location.href = '/login';
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      sessionStorage.removeItem('token');
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
