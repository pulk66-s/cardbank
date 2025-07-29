import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Don't send auth token for public endpoints
    const isPublicEndpoint = [
      '/cards/for-sale',
      '/cards/available',
      '/auth/login',
      '/auth/register'
    ].some(endpoint => config.url?.includes(endpoint));
    
    if (!isPublicEndpoint) {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect to login for public endpoints
      const isPublicEndpoint = [
        '/cards/for-sale',
        '/cards/available',
        '/auth/login',
        '/auth/register'
      ].some(endpoint => error.config?.url?.includes(endpoint));
      
      if (!isPublicEndpoint) {
        // Use dynamic import to avoid circular dependency
        import('../store/auth').then(({ useAuthStore }) => {
          useAuthStore.getState().clearAuth();
        });
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
