import { type DeepMockProxy, mockDeep, mockReset } from 'vitest-mock-extended';
import { PrismaClient } from '@prisma/client';

/**
 * Mock Prisma Client for unit tests
 * Uses vitest-mock-extended for deep mocking
 */

export type MockPrismaClient = DeepMockProxy<PrismaClient>;

let mockPrismaClient: MockPrismaClient;

/**
 * Get or create mock Prisma client instance
 */
export const getMockPrismaClient = (): MockPrismaClient => {
  if (!mockPrismaClient) {
    mockPrismaClient = mockDeep<PrismaClient>();
  }
  return mockPrismaClient;
};

/**
 * Reset mock Prisma client (call in beforeEach)
 */
export const resetMockPrismaClient = (): void => {
  if (mockPrismaClient) {
    mockReset(mockPrismaClient);
  }
};

export { mockPrismaClient };
