import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

/**
 * Frontend test setup
 * Configures Testing Library and global test utilities
 */

// Clean up after each test
afterEach(() => {
  cleanup();
});
