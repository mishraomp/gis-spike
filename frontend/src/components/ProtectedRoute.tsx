import { useEffect, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useKeycloak } from '../contexts/KeycloakContext';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
}

/**
 * HOC for protecting routes that require authentication
 * Optionally checks for specific role
 */
export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { authenticated, initialized, hasRole, login } = useKeycloak();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialized && !authenticated) {
      // Redirect to login if not authenticated
      login();
    }
  }, [initialized, authenticated, login]);

  useEffect(() => {
    if (initialized && authenticated && requiredRole && !hasRole(requiredRole)) {
      // Redirect to unauthorized page if role is missing
      navigate({ to: '/unauthorized' });
    }
  }, [initialized, authenticated, requiredRole, hasRole, navigate]);

  if (!initialized) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return null; // Will redirect to login
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return null; // Will redirect to unauthorized
  }

  return <>{children}</>;
};
