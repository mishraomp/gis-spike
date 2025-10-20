import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import * as jwt from 'jsonwebtoken';
import * as jwksClient from 'jwks-rsa';

interface JwtPayload {
  sub: string;
  iss: string;
  realm_access?: {
    roles?: string[];
  };
  resource_access?: Record<string, { roles?: string[] }>;
  [key: string]: unknown;
}

/**
 * KeycloakAuthGuard - validates JWT bearer tokens from Keycloak
 *
 * Validates:
 * - JWT signature using Keycloak's public key (JWKS)
 * - Token expiration
 * - Issuer claim
 * - Skips validation for @Public endpoints
 */
@Injectable()
export class KeycloakAuthGuard implements CanActivate {
  private readonly logger = new Logger(KeycloakAuthGuard.name);
  private jwksClient: jwksClient.JwksClient;
  private expectedIssuer: string;

  constructor(
    private reflector: Reflector,
    private configService: ConfigService,
  ) {
    const keycloakUrl =
      this.configService.get<string>('keycloak.url') ?? 'http://localhost:8080';
    const realm =
      this.configService.get<string>('keycloak.realm') ?? 'protected-lands';

    this.expectedIssuer = `${keycloakUrl}/realms/${realm}`;

    this.jwksClient = jwksClient.default({
      jwksUri: `${keycloakUrl}/realms/${realm}/protocol/openid-connect/certs`,
      cache: true,
      cacheMaxAge: 86400000, // 24 hours
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if endpoint is marked as @Public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user?: JwtPayload;
    }>();

    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Missing or invalid authorization header',
      );
    }

    const token = authHeader.substring(7);

    try {
      const decoded = await this.verifyToken(token);
      request.user = decoded;
      return true;
    } catch (error) {
      this.logger.error('Token verification failed', error);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private async verifyToken(token: string): Promise<JwtPayload> {
    return new Promise((resolve, reject) => {
      // Decode header to get key ID
      const decodedToken = jwt.decode(token, { complete: true });

      if (!decodedToken || typeof decodedToken === 'string') {
        reject(new Error('Invalid token format'));
        return;
      }

      const kid = decodedToken.header.kid;

      if (!kid) {
        reject(new Error('Token missing kid header'));
        return;
      }

      // Get signing key from JWKS
      this.jwksClient.getSigningKey(kid, (err, key) => {
        if (err) {
          reject(err);
          return;
        }

        const signingKey = key?.getPublicKey();

        if (!signingKey) {
          reject(new Error('Could not get signing key'));
          return;
        }

        // Verify token
        jwt.verify(
          token,
          signingKey,
          {
            issuer: this.expectedIssuer,
            algorithms: ['RS256'],
          },
          (verifyErr, decoded) => {
            if (verifyErr) {
              reject(verifyErr);
              return;
            }

            resolve(decoded as JwtPayload);
          },
        );
      });
    });
  }
}
