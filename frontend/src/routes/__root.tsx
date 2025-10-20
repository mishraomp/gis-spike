import { createRootRoute, Outlet, redirect } from '@tanstack/react-router';
import { useKeycloak } from '../contexts/KeycloakContext';

/**
 * Root route component with authentication context
 * All child routes inherit authentication state
 */
export const Route = createRootRoute({
  component: RootComponent,
  beforeLoad: async ({ location }) => {
    // Skip auth check for public routes
    const publicRoutes = ['/login', '/unauthorized'];
    if (publicRoutes.some((route) => location.pathname.startsWith(route))) {
      return {};
    }

    // For protected routes, check if authenticated
    // Note: This check happens on the client side
    // Actual authentication is handled by Keycloak
    const isAuthenticated =
      typeof window !== 'undefined' && window.localStorage.getItem('kc-token') !== null;

    if (!isAuthenticated) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
        },
      });
    }

    return {};
  },
});

function RootComponent() {
  const { initialized } = useKeycloak();

  if (!initialized) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <Outlet />
    </>
  );
}
