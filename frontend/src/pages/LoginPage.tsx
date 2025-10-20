import { useKeycloak } from '../contexts/KeycloakContext';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Container, Card, Button, Alert } from 'react-bootstrap';

export function LoginPage() {
  const { keycloak, initialized } = useKeycloak();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If already authenticated, redirect to home
    if (initialized && keycloak && keycloak.authenticated) {
      navigate({ to: '/' });
    }

    // Check for authentication errors in URL
    if (initialized && keycloak) {
      const urlParams = new URLSearchParams(window.location.search);
      const errorParam = urlParams.get('error');
      const errorDescription = urlParams.get('error_description');

      if (errorParam) {
        setError(errorDescription || 'Authentication failed. Please try again.');
      }
    }
  }, [initialized, keycloak, navigate]);

  const handleLogin = () => {
    try {
      if (keycloak) {
        setError(null);
        keycloak.login();
      }
    } catch (err) {
      setError('Unable to connect to authentication service. Please try again later.');
      console.error('Login error:', err);
    }
  };

  if (!initialized) {
    return (
      <Container
        className="d-flex align-items-center justify-content-center"
        style={{ minHeight: '100vh' }}
      >
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: '100vh' }}
    >
      <Card style={{ maxWidth: '400px', width: '100%' }}>
        <Card.Body className="p-5">
          <div className="text-center mb-4">
            <h1 className="h3 mb-3">Protected Lands GIS</h1>
            <p className="text-muted">Sign in to access the protected lands management system</p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Button variant="primary" size="lg" className="w-100" onClick={handleLogin}>
            Login with Keycloak
          </Button>

          <div className="mt-4 text-center">
            <small className="text-muted">Authentication powered by Keycloak</small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
