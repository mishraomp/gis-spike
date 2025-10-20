import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { KeycloakAuthGuard } from './guards/keycloak-auth.guard';
import { RoleGuard } from './guards/role.guard';

/**
 * AuthModule configures Keycloak JWT validation
 * Backend only validates bearer tokens - does NOT issue tokens
 * Frontend handles login flow with Keycloak directly
 *
 * Validates:
 * - JWT signature using Keycloak public key (JWKS)
 * - Issuer claim (must match Keycloak realm)
 * - Subject claim (user ID)
 * - Role claims for authorization
 */
@Module({
  imports: [ConfigModule],
  providers: [
    // Global authentication guard - validates JWT bearer tokens
    {
      provide: APP_GUARD,
      useClass: KeycloakAuthGuard,
    },
    // Global role guard - validates role claims for authorization
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
  ],
})
export class AuthModule {}
