import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactElement, type ReactNode } from 'react';
import { vi } from 'vitest';

/**
 * Frontend test utilities
 * Custom render function that wraps components with providers
 */

/**
 * Create a new QueryClient for each test
 */
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
    },
  });

interface AllTheProvidersProps {
  children: ReactNode;
}

/**
 * Wrapper component that provides all necessary context providers
 */
const AllTheProviders = ({ children }: AllTheProvidersProps) => {
  const queryClient = createTestQueryClient();

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};

/**
 * Custom render function that wraps component with providers
 * Use this instead of @testing-library/react's render
 */
const customRender = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
  render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything from @testing-library/react
export * from '@testing-library/react';

// Override render with custom render
export { customRender as render };

/**
 * Create mock Keycloak instance for tests
 */
export const createMockKeycloak = (overrides?: any) => ({
  authenticated: true,
  token: 'mock-token',
  login: vi.fn(),
  logout: vi.fn(),
  updateToken: vi.fn().mockResolvedValue(true),
  ...overrides,
});

/**
 * Create mock authenticated user
 */
export const createMockUser = (role: 'admin' | 'viewer' = 'viewer') => ({
  username: 'testuser',
  email: 'test@example.com',
  roles: [role],
});
