import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';

/**
 * RoleGuard - validates user roles from Keycloak JWT token
 *
 * Validates:
 * - Extracts roles from JWT token (added by Keycloak ResourceGuard)
 * - Compares required roles (from @Roles decorator) with user's roles
 * - Allows access if user has at least one required role
 * - Skips validation for @Public endpoints
 */
@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Check if endpoint is marked as @Public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Get required roles from @Roles decorator
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no roles specified, allow access (authenticated is enough)
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Get user from request (added by Keycloak guards)
    const request = context.switchToHttp().getRequest<{
      user?: {
        realm_access?: { roles?: string[] };
        resource_access?: Record<string, { roles?: string[] }>;
      };
    }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Extract roles from Keycloak token
    // Keycloak stores roles in resource_access[clientId].roles
    const userRoles: string[] = [];

    // Check realm roles
    if (user.realm_access?.roles) {
      userRoles.push(...user.realm_access.roles);
    }

    // Check client-specific roles
    if (user.resource_access) {
      Object.values(user.resource_access).forEach((resource) => {
        if (resource?.roles) {
          userRoles.push(...resource.roles);
        }
      });
    }

    // Check if user has at least one required role
    const hasRole = requiredRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      throw new ForbiddenException(
        `User does not have required role(s): ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
