import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const baseURL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const api = axios.create({
  baseURL
});

// add token automatically
api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  } catch {
    localStorage.removeItem('user');
  }
  return config;
});

// Handle responses and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 503 errors (service unavailable)
    if (error.response?.status === 503) {
      console.error('Service temporarily unavailable:', error.response.data.message);
      // You could show a user-friendly message here
    }
    // Handle 401 errors (unauthorized)
    else if (error.response?.status === 401) {
      console.error('Authentication failed:', error.response.data.message);
      // Optionally, clear user data and redirect to login
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default api;