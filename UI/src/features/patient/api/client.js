import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('meditrack_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified response handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check for 401 unauthorized
    if (error.response?.status === 401) {
      // Don't auto-redirect if it's already on login
      if (!window.location.pathname.includes('/login')) {
        console.warn('Authentication token expired or invalid');
      }
    }
    return Promise.reject(error);
  }
);

