import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

/**
 * User information extracted from Keycloak JWT token
 */
interface AuthUser {
  id: string;
  email?: string;
  name?: string;
  roles?: string[];
}

/**
 * Request object with user property from Keycloak
 */
interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

/**
 * CurrentUser decorator to extract user information from request
 * Extracts user data from Keycloak JWT token
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser | undefined => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.user;
  },
);
