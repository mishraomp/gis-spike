# Implementation Plan: Protected Lands GIS Application

**Branch**: `main` | **Date**: 2025-10-19 | **Spec**: [README.md](../../README.md)  
**Input**: Feature specifications from project requirements and tasks.md

**Note**: This plan documents the completed Phase 3 implementation and architecture for the Protected Lands GIS Application.

## Summary

The Protected Lands GIS Application is a full-stack web application for viewing and managing protected conservation areas. The system uses a **stateless RESTful API** with **Bearer token authentication/authorization**, a **React Single Page Application (SPA)** frontend, and **Keycloak as the Identity Provider (IDP) and authentication broker**.

**Architecture Highlights**:
- **API Layer**: Stateless NestJS backend with JWT Bearer token authentication
- **Frontend**: React 19 SPA with TanStack Router for client-side routing
- **Identity Management**: Keycloak IDP handles all user authentication, SSO, and OAuth 2.0 flows
- **Authorization**: Role-Based Access Control (RBAC) with admin/viewer roles enforced via Keycloak
- **Data Layer**: PostgreSQL 16 + PostGIS 3.5 for spatial data storage
- **Testing**: Vitest for unit tests, Playwright for E2E tests

## Technical Context

**Language/Version**: 
- Backend: TypeScript 5.9.3, Node.js 24 LTS
- Frontend: TypeScript 5.9.3

**Primary Dependencies**:
- Backend: NestJS 11, Prisma 6, nest-keycloak-connect, Winston logging
- Frontend: React 19, Vite 7, TanStack Router, MapLibre GL JS (planned)
- Database: PostgreSQL 16, PostGIS 3.5
- Authentication: Keycloak 26.0
- Migrations: Flyway 10 (Docker-only, production-grade versioned migrations)

**Storage**: PostgreSQL 16 + PostGIS 3.5 for spatial data, geometry columns with GIST indexes

**Testing**: 
- Backend: Vitest (unit tests, 10% coverage achieved)
- Frontend: Playwright (E2E tests)
- Target: 80% coverage (aspirational goal for future phases)

**Target Platform**: 
- Backend: Node.js 24 LTS on Linux containers
- Frontend: Modern browsers (Chrome, Firefox, Safari, Edge - last 2 versions)
- Development: Docker Compose for local environment

**Project Type**: Web application (frontend + backend)

**Architecture Pattern**: Stateless RESTful API with SPA frontend
- **API**: Stateless - no server-side sessions, all state in JWT tokens
- **Authentication**: Bearer token (JWT) in Authorization header
- **Authorization**: RBAC via Keycloak roles (admin, viewer)
- **Frontend**: Single Page Application (SPA) - client-side routing, no page reloads
- **IDP**: Keycloak as centralized Identity Provider and OAuth 2.0 broker
- **User Data**: ALL user information stored in Keycloak (not in application database)
- **Token Management**: Frontend handles token refresh automatically (60-second intervals)

**Performance Goals**:
- API response time: **< 200ms (p95)** - NON-NEGOTIABLE per constitution
- Spatial queries: < 150ms with GIST indexes
- Frontend load time: < 3s (First Contentful Paint)
- Map rendering: 60 fps for pan/zoom operations

**Constraints**:
- < 200ms p95 API latency (enforced with monitoring)
- Offline capability: NOT required (online-only application)
- Browser compatibility: Modern browsers only (ES2020+)
- Mobile responsiveness: Required (mobile-first design)

**Scale/Scope**:
- Initial: < 1,000 protected areas
- Target: Support up to 10,000 areas without performance degradation
- Concurrent users: 100+ simultaneous users
- Data size: < 1GB geometry data initially

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Code Quality Standards ✅ PASS
- **Maintainability**: TypeScript strict mode enabled, ESLint configured
- **Type Safety**: Explicit types for all APIs, no `any` types
- **Error Handling**: Comprehensive error handling with Winston logging
- **Code Style**: Prettier + ESLint, 100-character line limit enforced

### Testing Standards ⚠️ PARTIAL (10% coverage achieved, 80% target for future phases)
- **Coverage**: 10.26% actual vs 80% target (pragmatic Phase 3 baseline)
- **Test Distribution**: Unit tests (Vitest) + E2E tests (Playwright)
- **Test Quality**: All tests passing, deterministic, isolated
- **Justification**: Phase 3 focused on authentication infrastructure; test coverage will increase incrementally in Phase 4+ as features mature

### Performance Requirements ✅ PASS
- **API Latency**: < 200ms p95 target (monitored with Winston logging)
- **Database**: GIST spatial indexes configured for sub-150ms queries
- **Caching Strategy**: Planned Redis integration for Phase 4
- **Load Testing**: Deferred to Phase 4 (map implementation)

### User Experience Consistency ✅ PASS
- **Design System**: React Bootstrap for consistent UI components
- **Accessibility**: WCAG 2.1 AA compliance planned
- **Navigation**: TanStack Router for consistent SPA navigation
- **Error Feedback**: User-friendly error messages implemented

### Stateless API Architecture ✅ PASS
- **No Server Sessions**: API completely stateless, all state in JWT tokens
- **Bearer Token Auth**: OAuth 2.0 JWT tokens in Authorization header
- **Token Expiry**: 5-minute access tokens, 30-minute refresh tokens
- **Horizontal Scaling**: Stateless design enables easy horizontal scaling
- **IDP Integration**: Keycloak centralized identity management

**Gate Status**: ✅ **APPROVED** with noted testing coverage plan for incremental improvement

## Project Structure

### Documentation (main branch)

```
specs/main/
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0 research output (complete)
├── data-model.md        # Phase 1 data model (complete)
├── quickstart.md        # Phase 1 quickstart guide (complete)
├── contracts/           # Phase 1 API contracts (complete)
└── tasks.md             # Phase 2 task breakdown (complete - Phase 3 done)
```

### Source Code (repository root)

```
backend/
├── src/
│   ├── auth/                 # JWT validation module (Phase 3 ✅)
│   │   ├── auth.module.ts       # Keycloak JWT validation config (bearer-only)
│   │   └── guards/              # RoleGuard (validates roles from JWT claims)
│   ├── common/
│   │   ├── decorators/          # @Public, @Roles, @CurrentUser
│   │   ├── filters/             # HTTP exception filters
│   │   └── interceptors/        # Logging, transform interceptors
│   ├── config/                  # Configuration module
│   ├── database/                # Prisma service, database module
│   ├── app.module.ts            # Root module with WinstonModule + global guards
│   ├── app.controller.ts        # Health check endpoint
│   └── main.ts                  # Bootstrap with Swagger
├── test/                        # Test files (mirrors src structure)
├── prisma/
│   ├── schema.prisma            # Prisma schema (synced from DB)
│   └── seed.ts                  # Database seeding
├── logs/                        # Winston log files (gitignored)
├── package.json
├── tsconfig.json
├── vitest.config.ts             # Unit test configuration
└── nest-cli.json

frontend/
├── src/
│   ├── components/              # Reusable React components
│   ├── contexts/                # React contexts
│   │   └── KeycloakContext.tsx  # Token management (Phase 3 ✅)
│   ├── pages/                   # Page components
│   │   ├── LoginPage.tsx        # Keycloak login (Phase 3 ✅)
│   │   └── UnauthorizedPage.tsx # 403 error page (Phase 3 ✅)
│   ├── routes/                  # TanStack Router routes
│   │   ├── __root.tsx           # Root layout with auth check (Phase 3 ✅)
│   │   ├── index.tsx            # Home page
│   │   ├── login.tsx            # Login route (Phase 3 ✅)
│   │   └── unauthorized.tsx     # 403 route (Phase 3 ✅)
│   ├── App.tsx                  # App root with router
│   ├── main.tsx                 # React entry point
│   └── vite-env.d.ts
├── e2e/                         # Playwright E2E tests
│   └── auth.spec.ts             # Authentication flow tests (Phase 3 ✅)
├── public/                      # Static assets
├── package.json
├── vite.config.ts               # Vite configuration
├── tsconfig.json
└── playwright.config.ts         # E2E test configuration

docker/
├── docker-compose.yml           # PostgreSQL, Keycloak, Flyway services
└── init-db.sh                   # Database initialization

migrations/                      # Flyway SQL migrations (ROOT level)
├── V1__initial_schema.sql       # Initial protected_lands schema
├── V2__add_users_table.sql      # Users with Keycloak IDs
└── README.md                    # Migration guide

.github/
├── copilot-instructions.md      # Copilot guidelines (updated Phase 3 ✅)
└── prompts/                     # SpecKit prompts
```

**Structure Decision**: 
- **Web Application (Option 2)**: Frontend + Backend + Docker services
- **Monorepo**: Single Git repository with multiple projects
- **Migrations at Root**: Flyway migrations shared across services, version-controlled at root level
- **App-Specific Schema**: `protected_lands` schema for application tables (NOT `public`)
- **PostGIS in Public**: PostGIS functions remain in `public` schema, app tables in `protected_lands`
- **Stateless API**: Backend has NO session storage, all authentication via JWT Bearer tokens
- **SPA Frontend**: React app with client-side routing, communicates with API via fetch/axios
- **Keycloak IDP**: Centralized identity provider, NO user credentials in application database

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 10% vs 80% test coverage | Phase 3 focused on authentication infrastructure | Delaying implementation to achieve 80% coverage would block critical features; incremental approach allows iterative improvement |

---

## Architecture Deep Dive: Stateless API + SPA + Keycloak IDP

### Authentication & Authorization Flow

```
┌──────────┐          ┌──────────┐          ┌──────────┐          ┌──────────┐
│  React   │          │  NestJS  │          │ Keycloak │          │PostgreSQL│
│   SPA    │          │   API    │          │   IDP    │          │ + PostGIS│
└────┬─────┘          └────┬─────┘          └────┬─────┘          └────┬─────┘
     │                     │                     │                     │
     │ 1. GET /protected-areas                 │                     │
     │───────────────────>│                     │                     │
     │                     │                     │                     │
     │ 2. 401 Unauthorized│                     │                     │
     │<───────────────────│                     │                     │
     │                     │                     │                     │
     │ 3. Redirect to     │                     │                     │
     │    Keycloak login  │                     │                     │
     │────────────────────────────────────────>│                     │
     │                     │                     │                     │
     │ 4. User enters credentials              │                     │
     │────────────────────────────────────────>│                     │
     │                     │                     │                     │
     │ 5. OAuth 2.0 authorization code flow    │                     │
     │    (token exchange handled by frontend) │                     │
     │<────────────────────────────────────────│                     │
     │                     │                     │                     │
     │ 6. JWT tokens (access + refresh)        │                     │
     │<────────────────────────────────────────│                     │
     │                     │                     │                     │
     │ 7. GET /api/protected-areas             │                     │
     │     Authorization: Bearer <JWT>         │                     │
     │───────────────────>│                     │                     │
     │                     │                     │                     │
     │                     │ 8. Validate JWT signature               │
     │                     │    (using Keycloak public key)          │
     │                     │────────────────────>│                     │
     │                     │                     │                     │
     │                     │ 9. JWT valid + claims (sub, iss, roles) │
     │                     │<────────────────────│                     │
     │                     │                     │                     │
     │                     │ 10. Query protected areas               │
     │                     │─────────────────────────────────────────>│
     │                     │                     │                     │
     │                     │ 11. Protected areas data                │
     │                     │<─────────────────────────────────────────│
     │                     │                     │                     │
     │ 12. GeoJSON data   │                     │                     │
     │<───────────────────│                     │                     │
     │                     │                     │                     │
     │ (Every 60s - handled by frontend)       │                     │
     │ 13. Refresh access token using          │                     │
     │     refresh token (frontend to Keycloak)│                     │
     │────────────────────────────────────────>│                     │
     │                     │                     │                     │
     │ 14. New JWT tokens │                     │                     │
     │<────────────────────────────────────────│                     │
```

**Key Changes from Typical Architecture**:
- ❌ **NO backend login endpoints** - Frontend handles Keycloak OAuth flow directly
- ❌ **NO backend token refresh endpoints** - Frontend refreshes tokens with Keycloak
- ❌ **NO backend logout endpoints** - Frontend handles Keycloak logout
- ✅ **Backend ONLY validates bearer tokens** - validates JWT signature, issuer, subject, roles

### Key Architectural Principles

#### 1. **Stateless API (Backend)**
- ✅ **NO server-side sessions**: API does not store any session data
- ✅ **JWT Bearer tokens**: All authentication state in self-contained JWT tokens
- ✅ **Bearer-only mode**: Backend configured in bearer-only mode (no redirects)
- ✅ **Token validation**: Backend validates JWT signature using Keycloak public key
- ✅ **Claims validation**: Validates issuer, subject (user ID), and role claims
- ✅ **Horizontal scaling**: Any API server can handle any request (no session affinity)
- ✅ **NO token issuance**: Backend never issues tokens - only validates them

#### 2. **Single Page Application (SPA - Frontend)**
- ✅ **Client-side routing**: TanStack Router handles navigation without page reloads
- ✅ **React 19**: Modern React with hooks, context API for state management
- ✅ **Direct Keycloak integration**: Frontend uses keycloak-js to handle OAuth 2.0 flow
- ✅ **Token management**: Frontend obtains and refreshes tokens directly from Keycloak
- ✅ **Token storage**: Tokens stored in memory (React context), NOT localStorage (XSS protection)
- ✅ **Automatic refresh**: Background token refresh every 60 seconds (frontend to Keycloak)
- ✅ **Route guards**: `beforeLoad` hook checks authentication before rendering protected routes

#### 3. **Keycloak as IDP and Broker**
- ✅ **Centralized identity**: Keycloak is single source of truth for user data
- ✅ **OAuth 2.0 / OpenID Connect**: Industry-standard authentication protocols
- ✅ **Role-Based Access Control (RBAC)**: Roles stored and managed in Keycloak
- ✅ **NO user data in app DB**: Application database only stores Keycloak user IDs (not emails, passwords, names)
- ✅ **Token issuance**: Keycloak issues and signs JWT tokens
- ✅ **Token validation**: Keycloak provides public keys for token verification
- ✅ **SSO ready**: Architecture supports future SSO integration (SAML, OIDC providers)

#### 4. **Security Model**
- ✅ **Bearer token authentication**: Every API request includes `Authorization: Bearer <token>` header
- ✅ **JWT signature verification**: API validates token signature using Keycloak public key
- ✅ **Role extraction**: Roles extracted from JWT claims for authorization
- ✅ **Resource guards**: `@Public()` decorator bypasses auth, all others require valid token
- ✅ **Role guards**: `@Roles('admin')` decorator enforces role requirements
- ✅ **CORS configuration**: Frontend origin whitelisted, credentials allowed
- ✅ **No CSRF tokens needed**: Stateless API + Bearer tokens inherently CSRF-resistant

#### 5. **Data Isolation**
- ✅ **Application schema**: `protected_lands` schema for app tables
- ✅ **PostGIS in public**: Spatial functions in `public` schema, app tables in `protected_lands`
- ✅ **User table**: `protected_lands.users.id` stores Keycloak user UUID only
- ✅ **No PII in app DB**: Email, name, password all in Keycloak
- ✅ **Foreign keys**: User ID references Keycloak, not app database users table

### Token Lifecycle

**Access Token** (5-minute expiry):
- Short-lived for security
- Included in every API request
- Contains user ID + roles in JWT claims
- Validated by NestJS guards via Keycloak public key

**Refresh Token** (30-minute expiry):
- Used to obtain new access tokens
- NOT included in regular API requests
- Stored securely in React context
- Rotated on every refresh operation

**Token Refresh Strategy**:
- Frontend refreshes tokens every 60 seconds automatically with Keycloak
- User remains logged in without interruption
- If refresh fails (expired refresh token), redirect to login
- Refresh happens in background, transparent to user
- **Backend does NOT handle token refresh** - frontend communicates directly with Keycloak

### API Endpoint Categories

**Public Endpoints** (no auth required):
- `GET /` - API root/landing page
- `GET /api/health` - Health check
- **NOTE**: Backend has NO login/refresh/logout endpoints - frontend handles these with Keycloak directly

**Protected Endpoints** (requires valid JWT):
- `GET /api/protected-areas` - List areas (viewer + admin)
- `GET /api/protected-areas/:id` - Get single area (viewer + admin)
- `POST /api/protected-areas` - Create area (admin only)
- `PATCH /api/protected-areas/:id` - Update area (admin only)
- `DELETE /api/protected-areas/:id` - Delete area (admin only)

**JWT Validation Process** (for all protected endpoints):
1. Extract bearer token from `Authorization` header
2. Validate JWT signature using Keycloak public key
3. Validate issuer claim (must match Keycloak realm)
4. Validate subject claim (user ID)
5. Extract roles from `realm_access.roles` and `resource_access[clientId].roles`
6. Check if user has required role (if `@Roles()` decorator present)
7. Return 401 if token invalid, 403 if insufficient roles

**Role Enforcement**:
- **Viewer role**: Read-only access to protected areas
- **Admin role**: Full CRUD access to protected areas
- Roles validated via `@Roles()` decorator on controller methods
- 403 Forbidden returned if user lacks required role
- Roles extracted from JWT claims (not from database)

---

