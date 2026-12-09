
import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const REFRESH_URL = `${API_BASE_URL}/api/token/refresh/`;

let refreshPromise = null;
// Automatically attach the latest Access Token
axios.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('access');

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Automatically refresh expired Access Token
axios.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/api/token/refresh/')
    ) {
      originalRequest._retry = true;

      const refreshToken = sessionStorage.getItem('refresh');

      if (!refreshToken) {
        sessionStorage.removeItem('access');
        sessionStorage.removeItem('refresh');
        window.location.href = '/login';

        return Promise.reject(error);
      }

      try {
        // Prevent multiple simultaneous refresh requests
        if (!refreshPromise) {
          refreshPromise = axios.post(REFRESH_URL, {
            refresh: refreshToken
          })
          .then((response) => {
            const newAccess = response.data.access;

            sessionStorage.setItem('access', newAccess);

            if (response.data.refresh) {
              sessionStorage.setItem(
                'refresh',
                response.data.refresh
              );
            }

            return newAccess;
          })
          .finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;

        originalRequest.headers = originalRequest.headers || {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        // Retry the original request
        return axios(originalRequest);

      } catch (refreshError) {
        sessionStorage.removeItem('access');
        sessionStorage.removeItem('refresh');

        window.location.href = '/login';

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
