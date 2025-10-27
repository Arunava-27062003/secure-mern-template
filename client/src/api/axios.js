// client/src/api/axios.js
import axios from 'axios';
import { getAuth, setAuth, logout as exportedLogout } from '../context/AuthContext';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true
});

// Attach access token
api.interceptors.request.use((config) => {
  try {
    const auth = getAuth();
    if (auth?.accessToken) {
      config.headers = config.headers || {};
      config.headers['Authorization'] = `Bearer ${auth.accessToken}`;
    }
  } catch (e) {
    // ignore
  }
  return config;
}, (err) => Promise.reject(err));

let isRefreshing = false;
let failedQueue = [];

const processQueue = (err, token = null) => {
  failedQueue.forEach(p => (err ? p.reject(err) : p.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config || {};

    // Only handle 401 responses
    if (!error.response || error.response.status !== 401) return Promise.reject(error);

    // If this request explicitly opted out of refresh handling, reject
    const skip = originalRequest.headers && (originalRequest.headers['x-skip-refresh'] === '1' || originalRequest.headers['X-Skip-Refresh'] === '1');
    const isRefreshEndpoint = (originalRequest.url || '').includes('/auth/refresh') || skip;
    if (isRefreshEndpoint) {
      // Do not try to refresh again
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise(function (resolve, reject) {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers['Authorization'] = 'Bearer ' + token;
        return api(originalRequest);
      }).catch(err => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      console.log('[Axios] attempting refresh (from interceptor)');
      const refreshRes = await api.post('/auth/refresh', null, { headers: { 'x-skip-refresh': '1' } });
      const newAccessToken = refreshRes.data.accessToken;
      // update auth state for other modules
      if (typeof setAuth === 'function') setAuth({ accessToken: newAccessToken, user: refreshRes.data.user });
      processQueue(null, newAccessToken);
      originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;
      return api(originalRequest);
    } catch (err) {
      processQueue(err, null);
      // Ensure logout is called to clear client state
      try {
        if (typeof exportedLogout === 'function') exportedLogout();
      } catch (e) { /* ignore */ }
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
