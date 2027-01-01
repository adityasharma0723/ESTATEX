import axios from 'axios';
import { normalizeApiUrl } from './urls';

const API = axios.create({
    baseURL: normalizeApiUrl(import.meta.env.VITE_API_URL),
    withCredentials: true,
    timeout: 25000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor — attach token from localStorage as fallback
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor — handle 401
API.interceptors.response.use(
    (response) => {
        // SPA host rewrites or proxy errors can return index.html with a 200.
        // Never treat that as a successful API operation.
        if (typeof response.data === 'string' || response.data == null) {
            return Promise.reject(new Error('Unexpected server response'));
        }
        return response;
    },
    (error) => {
        if (error.response?.status === 401 && localStorage.getItem('token')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Don't redirect on login page
            if (!['/login','/register','/forgot-password'].includes(window.location.pathname) && !window.location.pathname.startsWith('/reset-password/')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default API;
