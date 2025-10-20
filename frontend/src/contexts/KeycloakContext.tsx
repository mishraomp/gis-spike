import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import Keycloak from 'keycloak-js';
import { setupAuthInterceptors } from '../services/api.interceptors';

interface KeycloakContextType {
  keycloak: Keycloak | null;
  authenticated: boolean;
  initialized: boolean;
  user: {
    username?: string;
    email?: string;
    roles: string[];
  } | null;
  login: () => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
  token: string | undefined;
}

const KeycloakContext = createContext<KeycloakContextType | undefined>(undefined);

interface KeycloakProviderProps {
  children: ReactNode;
}

/**
 * Keycloak Provider Component
 * Manages authentication state and token refresh
 */
export const KeycloakProvider = ({ children }: KeycloakProviderProps) => {
  const [keycloak, setKeycloak] = useState<Keycloak | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [user, setUser] = useState<KeycloakContextType['user']>(null);

  useEffect(() => {
    const keycloakInstance = new Keycloak({
      url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
      realm: import.meta.env.VITE_KEYCLOAK_REALM || 'protected-lands',
      clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'protected-lands-frontend',
    });

    keycloakInstance
      .init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        pkceMethod: 'S256',
      })
      .then((auth: boolean) => {
        setKeycloak(keycloakInstance);
        setAuthenticated(auth);
        setInitialized(true);

        if (auth && keycloakInstance.tokenParsed) {
          setUser({
            username: keycloakInstance.tokenParsed['preferred_username'],
            email: keycloakInstance.tokenParsed['email'],
            roles: keycloakInstance.tokenParsed['realm_access']?.['roles'] || [],
          });

          // Setup axios interceptors with keycloak instance
          setupAuthInterceptors(keycloakInstance);
        }

        // Setup token refresh every 60 seconds
        if (auth) {
          setInterval(() => {
            keycloakInstance
              .updateToken(70)
              .then((refreshed: boolean) => {
                if (refreshed) {
                  console.log('Token refreshed');
                }
              })
              .catch(() => {
                console.error('Failed to refresh token');
              });
          }, 60000);
        }
      })
      .catch((error: Error) => {
        console.error('Keycloak initialization failed:', error);
        setInitialized(true);
      });
  }, []);

  const login = () => {
    keycloak?.login();
  };

  const logout = () => {
    keycloak?.logout();
  };

  const hasRole = (role: string): boolean => {
    return user?.roles.includes(role) || false;
  };

  const value: KeycloakContextType = {
    keycloak,
    authenticated,
    initialized,
    user,
    login,
    logout,
    hasRole,
    token: keycloak?.token,
  };

  return <KeycloakContext.Provider value={value}>{children}</KeycloakContext.Provider>;
};

/**
 * Hook to access Keycloak context
 */
export const useKeycloak = (): KeycloakContextType => {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within KeycloakProvider');
  }
  return context;
};
