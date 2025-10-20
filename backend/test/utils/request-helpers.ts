import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Server } from 'http';

/**
 * Request helper utilities for E2E tests
 * Provides convenient methods for authenticated requests
 */

/**
 * Create authenticated request headers
 */
export const createAuthHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
});

/**
 * Create admin request headers with mock admin token
 */
export const createAdminHeaders = () => {
  const mockAdminToken = 'mock-admin-token'; // In real tests, use actual Keycloak token
  return createAuthHeaders(mockAdminToken);
};

/**
 * Create viewer request headers with mock viewer token
 */
export const createViewerHeaders = () => {
  const mockViewerToken = 'mock-viewer-token'; // In real tests, use actual Keycloak token
  return createAuthHeaders(mockViewerToken);
};

/**
 * Make authenticated GET request
 */
export const authenticatedGet = (
  app: INestApplication,
  url: string,
  token: string,
) => {
  return request(app.getHttpServer() as Server)
    .get(url)
    .set(createAuthHeaders(token));
};

/**
 * Make authenticated POST request
 */
export const authenticatedPost = (
  app: INestApplication,
  url: string,
  token: string,
  body: Record<string, unknown>,
) => {
  return request(app.getHttpServer() as Server)
    .post(url)
    .set(createAuthHeaders(token))
    .send(body);
};

/**
 * Make authenticated PATCH request
 */
export const authenticatedPatch = (
  app: INestApplication,
  url: string,
  token: string,
  body: Record<string, unknown>,
) => {
  return request(app.getHttpServer() as Server)
    .patch(url)
    .set(createAuthHeaders(token))
    .send(body);
};

/**
 * Make authenticated DELETE request
 */
export const authenticatedDelete = (
  app: INestApplication,
  url: string,
  token: string,
) => {
  return request(app.getHttpServer() as Server)
    .delete(url)
    .set(createAuthHeaders(token));
};

/**
 * Create test GeoJSON feature for protected area
 */
export const createTestFeature = (
  overrides?: Record<string, unknown>,
): Record<string, unknown> => ({
  type: 'Feature',
  geometry: {
    type: 'MultiPolygon',
    coordinates: [
      [
        [
          [-111.5, 44.4],
          [-111.5, 44.5],
          [-111.4, 44.5],
          [-111.4, 44.4],
          [-111.5, 44.4],
        ],
      ],
    ],
  },
  properties: {
    name: 'Test Protected Area',
    description: 'Test description',
    protectionType: 'NATIONAL_PARK',
    protectionStatus: 'ACTIVE',
    establishedDate: '2024-01-01T00:00:00.000Z',
    managingAuthority: 'Test Authority',
    legalReference: 'Test Reference',
    ...overrides,
  },
});

/**
 * Wait for async operations (useful in tests)
 */
export const waitFor = (ms: number): Promise<void> => {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
};
