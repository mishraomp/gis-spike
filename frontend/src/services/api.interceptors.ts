import api from './api';
import type Keycloak from 'keycloak-js';
import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

/**
 * Setup Axios interceptors for authentication
 * T057: Add Authorization Bearer token
 * T058: Handle token refresh on 401 responses
 */
export const setupAuthInterceptors = (keycloak: Keycloak | null) => {
  // Request interceptor: Add Authorization Bearer token
  api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      if (keycloak?.token) {
        config.headers.Authorization = `Bearer ${keycloak.token}`;
      }
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    },
  );

  // Response interceptor: Handle 401 and refresh token
  api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Handle 401 Unauthorized - attempt token refresh
      if (
        error.response?.status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        keycloak
      ) {
        originalRequest._retry = true;

        try {
          // Attempt to refresh the token (minimum 70 seconds validity)
          const refreshed = await keycloak.updateToken(70);

          if (refreshed && keycloak.token && originalRequest) {
            // Update the Authorization header with new token
            originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
            // Retry the original request
            return api(originalRequest);
          }
        } catch (refreshError) {
          // Token refresh failed - redirect to login
          console.error('Token refresh failed:', refreshError);
          keycloak.login();
          return Promise.reject(refreshError);
        }
      }

      // Handle 403 Forbidden
      if (error.response?.status === 403) {
        console.warn('Access forbidden - insufficient permissions');
      }

      return Promise.reject(error);
    },
  );
};
