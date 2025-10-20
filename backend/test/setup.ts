import { PrismaClient } from '@prisma/client';

/**
 * Test database setup
 * Initializes test database connection and cleans up after tests
 */

let prisma: PrismaClient;

/**
 * Setup function to run before all tests
 */
export const setupTestDatabase = async (): Promise<void> => {
  const databaseUrl =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/protected_lands_test?schema=protected_lands';

  prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  });

  await prisma.$connect();
  console.log('Test database connected');
};

/**
 * Cleanup function to run after all tests
 */
export const teardownTestDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
  console.log('Test database disconnected');
};

/**
 * Clean all test data from database
 */
export const cleanDatabase = async (): Promise<void> => {
  // Order matters - delete child records first to avoid foreign key constraints
  await prisma.activityLog.deleteMany();
  await prisma.protectedArea.deleteMany();
  await prisma.user.deleteMany();

  console.log('Test database cleaned');
};

/**
 * Get Prisma client instance
 */
export const getPrismaClient = (): PrismaClient => prisma;

export { prisma };
