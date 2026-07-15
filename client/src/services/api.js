const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
import axios from 'axios';

const api = axios.create({
  baseURL: API_URL,
});

// Add a request interceptor to attach JWT token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to format errors and handle token expiration
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response && error.response.data && error.response.data.message
        ? error.response.data.message
        : error.message;

    const errors =
      error.response && error.response.data && error.response.data.errors
        ? error.response.data.errors
        : null;

    const customError = new Error(message);
    customError.status = error.response ? error.response.status : 500;
    customError.errors = errors;

    // Auto logout if unauthorized (token expired / invalid)
    if (customError.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(customError);
  }
);

export const getImageUrl = (img) => {
  if (!img) return 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=800&auto=format&fit=crop';
  if (img.startsWith('http')) return img;
  const base = API_URL.replace(/\/api\/?$/, '');
  const cleanImg = img.startsWith('/') ? img : `/${img}`;
  return `${base}${cleanImg}`;
};

export default api;
