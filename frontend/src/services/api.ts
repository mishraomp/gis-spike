import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * API client instance with axios
 * Configured with base URL, error handling, and interceptors
 */
export const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor: Add Authorization Bearer token from Keycloak
 * Managed by separate interceptor file (api.interceptors.ts)
 */
export const setupApiInterceptors = (getToken: () => string | null) => {
  // Request interceptor - add bearer token
  api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );

  // Response interceptor - handle errors
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      // Handle 401 (unauthorized) - token refresh or redirect to login
      // Managed by separate interceptor file (api.interceptors.ts)
      if (error.response?.status === 401) {
        // This will be handled by KeycloakContext or auth interceptor
        console.warn('Unauthorized request - token may have expired');
      }

      if (error.response?.status === 403) {
        console.warn('Forbidden - insufficient permissions');
      }

      return Promise.reject(error);
    },
  );
};

export default api;
