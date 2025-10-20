import { Link } from '@tanstack/react-router';
import { Container, Card, Button } from 'react-bootstrap';

export function UnauthorizedPage() {
  return (
    <Container
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: '100vh' }}
    >
      <Card style={{ maxWidth: '500px', width: '100%' }}>
        <Card.Body className="p-5 text-center">
          <div className="mb-4">
            <div className="display-1 text-danger">403</div>
            <h1 className="h3 mb-3">Access Denied</h1>
            <p className="text-muted">
              You don't have permission to access this resource. This page requires specific roles
              or permissions.
            </p>
          </div>

          <div className="d-flex gap-2 justify-content-center">
            <Link to="/">
              <Button variant="primary">Go to Home</Button>
            </Link>
            <Link to="/login">
              <Button variant="outline-secondary">Login with Different Account</Button>
            </Link>
          </div>

          <div className="mt-4">
            <small className="text-muted">
              If you believe this is an error, please contact your administrator.
            </small>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
