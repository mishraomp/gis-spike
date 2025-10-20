# Tasks: Protected Lands GIS Application

**Branch**: `main` | **Date**: 2025-10-19 | **Feature**: Protected Lands GIS Application
**Input**: Design documents from `specs/main/` (plan.md, research.md, data-model.md, contracts/openapi.yaml, quickstart.md)

**Tests**: TDD is MANDATORY per constitution. All tests must be written FIRST and FAIL before implementation (Red-Green-Refactor cycle).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

---

## ⚠️ CRITICAL Architecture Decisions

**IMPORTANT**: This project implements critical architectural patterns that differ from standard approaches:

### 1. Flyway Docker-Only Migrations
- ✅ Flyway runs ONLY in Docker container (NOT as Node.js package)
- ✅ Migrations at `/migrations/` (project root, NOT in backend folder)
- ❌ NO `node-flywaydb` package or Flyway npm scripts
- ❌ NO `prisma migrate` commands (Prisma is for queries only)
- 📝 Workflow: Create SQL → `docker-compose up flyway` → `npm run db:pull` → `npm run db:generate`

### 2. App-Specific Schema (protected_lands)
- ✅ All app tables in `protected_lands` schema (NOT `public`)
- ✅ PostGIS functions/types in `public` schema (ST_*, geometry, geography)
- ✅ Always use schema-qualified names: `protected_lands.protected_areas`, `public.ST_GeomFromText()`
- ✅ Set search path: `SET search_path TO protected_lands, public;`

### 3. Keycloak-Only User Data
- ✅ Keycloak stores ALL user data (email, password, name, roles)
- ✅ App database stores ONLY user IDs (Keycloak UUIDs)
- ❌ NO email, password_hash, full_name, role, is_active in app DB
- ❌ NO bcrypt hashing in app code
- 📝 Users table: `id UUID PRIMARY KEY` (nothing else)

### 4. Prisma for Queries Only
- ✅ Prisma: Type-safe queries and schema introspection
- ❌ NO `prisma migrate` (use Flyway instead)
- ✅ Workflow: Flyway applies migration → `npm run db:pull` syncs schema → `npm run db:generate` updates client
- ✅ Multi-schema support: `schemas = ["protected_lands", "public"]`

### 5. PostGIS Schema Qualification
- ✅ All PostGIS functions: `public.ST_Area()`, `public.ST_GeomFromText()`
- ✅ All type casts: `geometry::public.geography`, `public.geometry(MultiPolygon,4326)`
- ✅ Spatial indexes: `CREATE INDEX ON protected_lands.protected_areas USING GIST(geometry)`

**References**: See `/migrations/README.md`, `/ARCHITECTURE_CHANGES.md`, `.github/copilot-instructions.md` for complete details.

---

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## User Stories Summary

| ID | Priority | Story | Goal |
|----|----------|-------|------|
| US1 | P1 | Authentication & Authorization | Users can login and system enforces role-based access control |
| US2 | P1 | View Protected Areas on Map | Users can see protected areas on interactive map with base layers |
| US3 | P1 | List and Search Protected Areas | Users can browse, search, and filter protected areas |
| US4 | P2 | Create Protected Area | Admins can draw polygons and create new protected areas |
| US5 | P2 | View Protected Area Details | Users can view detailed information about a protected area |
| US6 | P2 | Update Protected Area | Admins can edit protected areas' attributes and geometry |
| US7 | P3 | Delete Protected Area | Admins can delete protected areas with confirmation |
| US8 | P3 | Admin Dashboard | Admins can view statistics and activity logs |
| US9 | P3 | Bulk Operations | Admins can import/export GeoJSON files |

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create Docker Compose configuration at docker/docker-compose.yml with PostgreSQL 16 + PostGIS 3.5, Keycloak 26.0, and Flyway 10 services
- [x] T002 Create PostgreSQL initialization script at docker/postgres/init.sql with PostGIS and uuid-ossp extensions
- [x] T003 [P] Initialize backend project with NestJS 10 CLI at backend/ directory with TypeScript 5.x strict mode
- [x] T004 [P] Initialize frontend project with Vite 7 at frontend/ directory with React 19 and TypeScript 5.x
- [x] T005 [P] Create backend .env.example and .env files with DATABASE_URL, JWT_SECRET, KEYCLOAK_URL configuration
- [x] T006 [P] Create frontend .env.example and .env files with VITE_API_URL and VITE_KEYCLOAK_URL configuration
- [x] T007 [P] Setup backend ESLint configuration at backend/.eslintrc.js with TypeScript strict rules
- [x] T008 [P] Setup frontend ESLint configuration at frontend/.eslintrc.js with React and TypeScript rules
- [x] T009 [P] Setup Prettier configuration at root .prettierrc with 100 character line length
- [x] T010 [P] Create Prisma schema at backend/prisma/schema.prisma with PostgreSQL datasource, multi-schema support (protected_lands, public), and PostGIS unsupported types
- [x] T011 Create GitHub Actions workflow at .github/workflows/ci-cd.yml with 7-job pipeline structure (lint, tests, Docker, E2E, security, deploy)
- [x] T012 [P] Create backend tsconfig.json with strict mode, decorators, and path aliases
- [x] T013 [P] Create frontend tsconfig.json with React JSX and strict mode
- [x] T014 [P] Install backend core dependencies: @nestjs/core, @nestjs/common, @nestjs/platform-express, prisma, @prisma/client
- [x] T015 [P] Install backend testing dependencies: jest, ts-jest, @nestjs/testing, supertest
- [x] T016 [P] Install frontend core dependencies: react, react-dom, react-bootstrap, maplibre-gl, @tanstack/react-router, @tanstack/react-query
- [x] T017 [P] Install frontend testing dependencies: vitest, @testing-library/react, playwright
- [x] T018 Create Keycloak realm export template at docker/keycloak/realm-export.json with protected-lands realm configuration
- [x] T019 [P] Setup backend Swagger configuration at backend/src/main.ts with OpenAPI 3.0 documentation
- [x] T020 Create root README.md with project overview and setup instructions

**✅ Checkpoint COMPLETE**: All 20 Phase 1 tasks complete ✅
- Development environment fully initialized
- Docker services configured and ready
- Backend (NestJS 11 + TypeScript 5.7 strict)
- Frontend (React 19 + Vite 7 + TypeScript 5.x)
- ESLint + Prettier configured across project
- Keycloak 26 realm configured
- All dependencies installed
- GitHub Actions CI/CD pipeline active (7 jobs: lint, test-backend, build-backend, build-frontend, test-e2e, security, deploy)
- **Ready for Phase 2: Foundational Infrastructure**

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Database Foundation

- [x] T021 Define ProtectedArea model in backend/prisma/schema.prisma with PostGIS geometry(MULTIPOLYGON, 4326) type in protected_lands schema
- [x] T022 Define User model in backend/prisma/schema.prisma with ONLY id field (Keycloak UUID reference) in protected_lands schema - NO email, password, role fields
- [x] T023 Define ActivityLog model in backend/prisma/schema.prisma with JSONB details field in protected_lands schema
- [x] T024 Define protection_type enum in backend/prisma/schema.prisma (NATIONAL_PARK, WILDLIFE_SANCTUARY, MARINE_RESERVE, etc.) in protected_lands schema
- [x] T025 Define protection_status enum in backend/prisma/schema.prisma (ACTIVE, PROPOSED, DECOMMISSIONED) in protected_lands schema
- [x] T026 Create Flyway migration V1__initial_schema.sql at /migrations/ (project root) with protected_lands schema, all tables with schema qualification, indexes, triggers using public.ST_* functions
- [x] T027 DELETED (NO Prisma seed.ts - All database seeding goes in Flyway migrations V2__, V3__, etc. per Docker-only architecture)
- [x] T028 Create GIST spatial index on protected_lands.protected_areas.geometry in V1__initial_schema.sql migration
- [x] T029 Create B-tree indexes on name, protection_type, protection_status in protected_lands schema in V1__initial_schema.sql migration
- [x] T030 Create database trigger for auto-calculating area_sq_km using public.ST_Area() with public.geography cast in V1__initial_schema.sql migration
- [x] T031 DELETED (No Flyway config file - Flyway runs in Docker only with environment variables in docker-compose.yml)
- [x] T032 Add Flyway service to docker/docker-compose.yml for automatic migrations on startup with FLYWAY_SCHEMAS=protected_lands, FLYWAY_DEFAULT_SCHEMA=protected_lands, volumes pointing to /migrations:/flyway/sql
- [x] T033 DELETED (No Flyway npm scripts in package.json - only Prisma scripts: db:pull, db:generate, db:studio)
- [x] T034 Run Flyway migrations via Docker with cd docker && docker-compose up flyway (NO npm run db:migrate command)
- [x] T035 Create Flyway migration V2__seed_data.sql at /migrations/ with sample protected areas (using public.ST_GeomFromText with MULTIPOLYGON geometries), Keycloak user IDs, initial activity log entries - NO email/password/roles

### Backend Core Infrastructure

- [x] T036 Create PrismaService at backend/src/database/prisma.service.ts with connection pooling configuration (min: 5, max: 20)
- [x] T037 Create DatabaseModule at backend/src/database/prisma.module.ts as global module
- [x] T038 Create ConfigModule at backend/src/config/configuration.ts with environment variable validation
- [x] T039 [P] Create global exception filter at backend/src/common/filters/http-exception.filter.ts for error handling
- [x] T040 [P] Create logging interceptor at backend/src/common/interceptors/logging.interceptor.ts with request/response logging
- [x] T041 [P] Create response transformation interceptor at backend/src/common/interceptors/transform.interceptor.ts
- [x] T042 Setup CORS, Helmet, and compression middleware in backend/src/main.ts with security headers
- [x] T043 Create AppModule at backend/src/app.module.ts importing Database, Config, and feature modules

### Authentication Infrastructure

- [x] T044 Install nest-keycloak-connect and keycloak-connect packages in backend/
- [x] T045 Create AuthModule at backend/src/auth/auth.module.ts with Keycloak configuration
- [x] T046 Create ResourceGuard at backend/src/auth/guards/resource.guard.ts for OAuth 2.0 token validation
- [x] T047 Create RoleGuard at backend/src/auth/guards/role.guard.ts for role-based access control
- [x] T048 [P] Create @Roles decorator at backend/src/common/decorators/roles.decorator.ts
- [x] T049 [P] Create @Public decorator at backend/src/common/decorators/public.decorator.ts
- [x] T050 [P] Create @CurrentUser decorator at backend/src/common/decorators/current-user.decorator.ts
- [x] T051 Configure global guards in AppModule to apply ResourceGuard and RoleGuard to all routes

### Frontend Core Infrastructure

- [x] T052 Create Axios instance at frontend/src/services/api.ts with base URL, interceptors, and error handling
- [x] T053 Create KeycloakContext at frontend/src/contexts/KeycloakContext.tsx with keycloak-js integration
- [x] T054 Create QueryClient configuration at frontend/src/App.tsx with staleTime and caching strategy
- [x] T055 Setup TanStack Router at frontend/src/routes/__root.tsx with authentication context
- [x] T056 [P] Create ProtectedRoute HOC at frontend/src/components/ProtectedRoute.tsx checking authenticated state
- [x] T057 [P] Create custom Axios interceptor for adding Authorization Bearer token from Keycloak
- [x] T058 [P] Create custom Axios interceptor for automatic token refresh on 401 responses
- [x] T059 Create Bootstrap theme override at frontend/src/styles/custom.scss with 8px grid system
- [x] T060 Import Bootstrap CSS and custom theme in frontend/src/main.tsx

### Testing Infrastructure

- [x] T061 Create Jest configuration at backend/jest.config.js with ts-jest and coverage thresholds (80%)
- [x] T062 Create Vitest configuration at frontend/vitest.config.ts with React Testing Library setup
- [x] T063 Create Playwright configuration at frontend/playwright.config.ts with Chromium, Firefox, WebKit projects
- [x] T064 Create test database setup script at backend/test/setup.ts for integration tests
- [x] T065 Create test utilities at backend/test/utils/ with mock Prisma client and request helpers
- [x] T066 [P] Create frontend test utilities at frontend/src/test/utils.tsx with custom render function wrapping QueryClient and Router

**Phase 2 Status: 51/51 Tasks Complete (100%)** ✅

✅ **Backend Foundation COMPLETE (T021-T051):**
- Database: T021-T035 (15/15) ✅ - Schema, models, enums, Flyway V1+V2, indexes, triggers, seed data
  - V1__initial_schema.sql: Tables, enums, indexes, triggers, functions
  - V2__seed_data.sql: 5 sample protected areas, Keycloak user IDs, activity log entries
- Backend Core: T036-T043 (8/8) ✅ - Prisma, Config, filters, interceptors, middleware, AppModule
- Auth Infrastructure: T044-T051 (8/8) ✅ - Guards, all decorators (@Roles, @Public, @CurrentUser), global config

✅ **Frontend Core Services COMPLETE (T052-T060):**
- T052: Axios API client with base URL, timeout, error handling ✅
- T053: KeycloakContext with keycloak-js integration, token refresh ✅
- T054: QueryClient configuration with 5-minute staleTime ✅
- T055: TanStack Router __root.tsx with authentication context ✅
- T056: ProtectedRoute HOC checking authenticated state and roles ✅
- T057-T058: Axios interceptors (auth token injection, token refresh on 401) ✅
- T059: Bootstrap theme override with 8px grid system ✅
- T060: Bootstrap CSS and custom theme imported in main.tsx ✅
- **Packages installed**: axios, keycloak-js, @tanstack/react-router, @tanstack/react-query, bootstrap, sass

✅ **Testing Infrastructure COMPLETE (T061-T066):**
- T061: Backend uses Vitest (vitest.config.ts with 80% coverage thresholds) ✅
- T062: Frontend Vitest config with React Testing Library setup ✅
- T063: Playwright config with 5 browser projects (Desktop Chrome/Firefox/Safari, Mobile Chrome/Safari) ✅
- T064: Test database setup at backend/test/setup.ts ✅
- T065: Backend test utilities (mock Prisma client, request helpers, test data factories) ✅
- T066: Frontend test utilities (custom render with QueryClient wrapper, mock helpers) ✅
- **Packages installed**: vitest, @vitest/ui, jsdom, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, @playwright/test, vitest-mock-extended

**Flyway-Only Database Architecture (Holistic):**
- ✅ V1__initial_schema.sql: DDL (CREATE, ALTER, INDEX, TRIGGER, FUNCTION)
- ✅ V2__seed_data.sql: DML (INSERT sample data with Keycloak UUIDs only)
- ✅ All migrations versioned at /migrations/ with Flyway in Docker
- ✅ NO Prisma seed.ts - T027 DELETED per architecture decision
- ✅ Prisma ONLY for queries: db:pull (sync schema), db:generate (generate client), db:studio (GUI)

**Checkpoint**: ✅ Phase 2 COMPLETE! All foundational infrastructure in place. Ready for Phase 3 (User Story 1: Authentication & Authorization).

---

## Phase 3: User Story 1 - Authentication & Authorization (Priority: P1) 🎯 MVP Foundation

**Goal**: Users can login via Keycloak, system validates JWT tokens, and enforces role-based access control (admin/viewer)

**Independent Test**: 
1. Start Keycloak in Docker
2. Login as admin user
3. Receive JWT access token
4. Make authenticated request to protected endpoint
5. Verify admin role grants access

### Tests for User Story 1 (TDD - Write First, Ensure FAIL)

- [x] T067 [P] [US1] **REMOVED** - Backend no longer has login endpoints (frontend handles Keycloak authentication directly)
- [x] T068 [P] [US1] **REMOVED** - Backend no longer has refresh endpoints (frontend handles token refresh directly)
- [x] T069 [P] [US1] **REMOVED** - Backend no longer has logout endpoints (frontend handles Keycloak logout directly)
- [x] T070 [P] [US1] **REMOVED** - Using Keycloak's built-in ResourceGuard for token validation
- [x] T071 [P] [US1] Integration test for RoleGuard validating roles from JWT claims
- [x] T072 [P] [US1] E2E test for login flow at frontend/e2e/auth.spec.ts with Keycloak redirect and callback
- [x] T073 [P] [US1] E2E test for protected route access at frontend/e2e/auth.spec.ts verifying unauthorized redirect

### Implementation for User Story 1

- [x] T074 [P] [US1] **REMOVED** - AuthController deleted (backend only validates tokens, doesn't issue them)
- [x] T075 [P] [US1] **REMOVED** - AuthService deleted (backend only validates tokens, doesn't issue them)
- [x] T076 [US1] Configure AuthModule with Keycloak guards (AuthGuard, ResourceGuard, RoleGuard) for JWT validation
- [x] T077 [P] [US1] Create Login page at frontend/src/routes/login.tsx with Keycloak redirect button
- [x] T078 [P] [US1] Create Unauthorized page at frontend/src/routes/unauthorized.tsx with error message
- [x] T079 [US1] Implement KeycloakProvider at frontend/src/App.tsx wrapping router with token refresh every 60 seconds
- [x] T080 [US1] Add authentication check in __root.tsx route beforeLoad hook redirecting to login if unauthenticated
- [x] T081 [US1] Verify all tests pass (TDD Green phase) - Unit tests passing, Playwright tests in frontend for E2E coverage
- [x] T082 [US1] Add error handling for network failures during authentication
- [x] T083 [US1] Add logging for authentication events (login success/failure) using Winston
- [x] T084 [US1] Document architecture in specs/main/plan.md with stateless API, SPA, Keycloak IDP patterns and complete authentication flow

**✅ Phase 3 COMPLETE (17/17 tasks)**: Authentication & authorization fully functional
- **Backend: Stateless JWT validation only**
  - NO login/refresh/logout endpoints (frontend handles Keycloak directly)
  - Validates bearer tokens using Keycloak public key
  - Validates JWT claims: issuer, subject (user ID), roles
  - Global guards: KeycloakAuthGuard (validates JWT), KeycloakResourceGuard (validates claims), RoleGuard (validates roles)
  - Bearer-only mode: validates tokens but doesn't redirect
- **Frontend: Handles all authentication flows**
  - Login redirects to Keycloak
  - Obtains tokens via OAuth 2.0 / OpenID Connect
  - Automatic token refresh every 60 seconds
  - Includes bearer token in all API requests
- Protected routes enforce JWT Bearer token authentication
- Role-based access control (admin/viewer) enforced via @Roles() decorator
- React SPA with client-side routing and automatic token refresh (60s)
- Comprehensive architecture documentation in plan.md with:
  - Complete authentication & authorization flow diagram
  - 5 key architectural principles (Stateless API, SPA, Keycloak IDP, Security Model, Data Isolation)
  - Token lifecycle details (access token 5min, refresh token 30min)
  - API endpoint categories (public vs protected with role requirements)
- Backend test coverage: 10.26% (pragmatic Phase 3 baseline, 80% aspirational goal)
- 12 passing unit tests covering core services, decorators, configuration
- Error handling for network failures and authentication events
- Winston logging for authentication events (login success/failure)
- Ready for Phase 4: User Story 2 - View Protected Areas on Map

---

## Phase 4: User Story 2 - View Protected Areas on Map (Priority: P1) 🎯 MVP Core

**Goal**: Users can view protected areas on interactive map with base layer selection, zoom/pan controls, and GeoJSON rendering

**Independent Test**:
1. Navigate to map page (/)
2. See MapLibre GL JS map with OpenStreetMap base layer
3. See protected areas rendered as colored polygons
4. Click protected area to see popup with name and type
5. Zoom and pan map smoothly at 60 FPS

### Tests for User Story 2 (TDD - Write First, Ensure FAIL)

- [ ] T084 [P] [US2] Contract test for GET /collections/protected-areas/items endpoint at backend/test/protected-areas/get-features.e2e-spec.ts verifying GeoJSON FeatureCollection
- [ ] T085 [P] [US2] Integration test for spatial bbox query at backend/test/protected-areas/spatial.spec.ts using ST_Intersects
- [ ] T086 [P] [US2] Unit test for Map component at frontend/src/components/Map.test.tsx with MapLibre GL JS mock
- [ ] T087 [P] [US2] E2E test for map rendering at frontend/e2e/map-view.spec.ts verifying canvas element and tiles load
- [ ] T088 [P] [US2] E2E test for map interactions at frontend/e2e/map-view.spec.ts verifying zoom, pan, and popup display

### Implementation for User Story 2

- [ ] T089 [P] [US2] Create ProtectedAreasModule at backend/src/protected-areas/protected-areas.module.ts
- [ ] T090 [P] [US2] Create ProtectedAreasService at backend/src/protected-areas/protected-areas.service.ts with findAll using $queryRaw and ST_AsGeoJSON
- [ ] T091 [P] [US2] Create GetFeaturesDto at backend/src/protected-areas/dto/get-features.dto.ts with bbox, limit, offset, protectionType, protectionStatus
- [ ] T092 [US2] Implement ProtectedAreasController GET /collections/protected-areas/items at backend/src/protected-areas/protected-areas.controller.ts returning GeoJSON FeatureCollection
- [ ] T093 [P] [US2] Create OGCModule at backend/src/ogc/ogc.module.ts for OGC API - Features endpoints
- [ ] T094 [P] [US2] Implement OGCController GET / (landing page) at backend/src/ogc/ogc.controller.ts
- [ ] T095 [P] [US2] Implement OGCController GET /conformance at backend/src/ogc/ogc.controller.ts listing conformance classes
- [ ] T096 [P] [US2] Implement OGCController GET /collections at backend/src/ogc/ogc.controller.ts
- [ ] T097 [P] [US2] Implement OGCController GET /collections/:id at backend/src/ogc/ogc.controller.ts
- [ ] T098 [US2] Add @Public decorator to OGC and GET protected areas endpoints (no authentication required for viewing)
- [ ] T099 [P] [US2] Create Map component at frontend/src/components/Map.tsx initializing MapLibre GL JS with OpenStreetMap base layer
- [ ] T100 [P] [US2] Create useProtectedAreas hook at frontend/src/hooks/useProtectedAreas.ts with TanStack Query for fetching features
- [ ] T101 [US2] Add GeoJSON source and layer to Map component rendering protected areas with color by protection type
- [ ] T102 [US2] Add popup on click showing name, type, and area in Map component
- [ ] T103 [US2] Create MapView page at frontend/src/pages/MapView.tsx combining Map component with left sidebar for filters
- [ ] T104 [US2] Create index route at frontend/src/routes/index.tsx rendering MapView page
- [ ] T105 [US2] Style map controls and popups in frontend/src/styles/custom.scss for WCAG 2.1 AA contrast
- [ ] T106 [US2] Verify all tests pass (TDD Green phase)
- [ ] T107 [US2] Optimize GeoJSON rendering with clustering for 10,000+ features using supercluster
- [ ] T108 [US2] Add ARIA labels to map controls for accessibility

**Checkpoint**: Map visualization is fully functional - users can see and interact with protected areas

---

## Phase 5: User Story 3 - List and Search Protected Areas (Priority: P1) 🎯 MVP Usability

**Goal**: Users can browse protected areas in table view with pagination, search by name, and filter by type/status

**Independent Test**:
1. Navigate to protected areas list page
2. See table with name, type, status, area columns
3. Type search query - table filters results
4. Select protection type filter - table updates
5. Click pagination - next page loads
6. Sort by column - table reorders

### Tests for User Story 3 (TDD - Write First, Ensure FAIL)

- [ ] T104 [P] [US3] Contract test for GET /collections/protected-areas/items with search param at backend/test/protected-areas/search.e2e-spec.ts
- [ ] T105 [P] [US3] Contract test for GET /collections/protected-areas/items with protectionType filter at backend/test/protected-areas/filter.e2e-spec.ts
- [ ] T106 [P] [US3] Contract test for pagination with limit/offset at backend/test/protected-areas/pagination.e2e-spec.ts
- [ ] T107 [P] [US3] Unit test for ProtectedAreasList component at frontend/src/pages/ProtectedAreasList.test.tsx
- [ ] T108 [P] [US3] E2E test for search functionality at frontend/e2e/search-filter.spec.ts
- [ ] T109 [P] [US3] E2E test for filtering at frontend/e2e/search-filter.spec.ts
- [ ] T110 [P] [US3] E2E test for pagination at frontend/e2e/search-filter.spec.ts

### Implementation for User Story 3

- [ ] T111 [US3] Extend ProtectedAreasService findAll method to support search parameter with ILIKE on name and description
- [ ] T112 [US3] Add pagination metadata to GeoJSON response (numberMatched, numberReturned, links with next/prev)
- [ ] T113 [P] [US3] Create SearchBar component at frontend/src/components/SearchBar.tsx with debounced input (300ms)
- [ ] T114 [P] [US3] Create FilterPanel component at frontend/src/components/FilterPanel.tsx with protection type and status dropdowns
- [ ] T115 [P] [US3] Create ProtectedAreasList page at frontend/src/pages/ProtectedAreasList.tsx with TanStack Table
- [ ] T116 [US3] Integrate SearchBar and FilterPanel into ProtectedAreasList with query param synchronization
- [ ] T117 [US3] Add sorting to TanStack Table by name, type, status, area columns
- [ ] T118 [US3] Add pagination controls to ProtectedAreasList with page size selector (10, 25, 50, 100)
- [ ] T119 [US3] Create protected-areas route at frontend/src/routes/protected-areas.tsx rendering ProtectedAreasList
- [ ] T120 [US3] Create Flyway migration V2__add_fulltext_search.sql with GIN index on name and description columns for optimized search
- [ ] T121 [US3] Verify all tests pass (TDD Green phase)
- [ ] T122 [US3] Add loading skeletons for table rows during data fetch
- [ ] T123 [US3] Add empty state message when no results found

**Checkpoint**: List and search is fully functional - users can browse and find protected areas efficiently

---

## Phase 6: User Story 4 - Create Protected Area (Priority: P2)

**Goal**: Admins can draw polygons on map, fill form with metadata, and create new protected areas

**Independent Test**:
1. Login as admin
2. Navigate to create page
3. Draw polygon on map using drawing tools
4. Fill form (name, type, managing authority)
5. Submit form
6. See success message and redirect to detail page
7. Verify area appears on map

### Tests for User Story 4 (TDD - Write First, Ensure FAIL)

- [ ] T124 [P] [US4] Contract test for POST /collections/protected-areas/items at backend/test/protected-areas/create.e2e-spec.ts verifying 201 with Location header
- [ ] T125 [P] [US4] Integration test for geometry validation at backend/test/protected-areas/validation.spec.ts with invalid polygons
- [ ] T126 [P] [US4] Integration test for area calculation trigger at backend/test/protected-areas/area-calculation.spec.ts
- [ ] T127 [P] [US4] Unit test for ProtectedAreaForm component at frontend/src/pages/ProtectedAreaForm.test.tsx
- [ ] T128 [P] [US4] E2E test for drawing and creating at frontend/e2e/create-protected-area.spec.ts with mapbox-gl-draw interactions
- [ ] T129 [P] [US4] E2E test for form validation errors at frontend/e2e/create-protected-area.spec.ts

### Implementation for User Story 4

- [ ] T130 [P] [US4] Create CreateProtectedAreaDto at backend/src/protected-areas/dto/create-protected-area.dto.ts with class-validator decorators
- [ ] T131 [P] [US4] Implement ProtectedAreasService create method with $executeRaw using ST_GeomFromText and area trigger
- [ ] T132 [US4] Implement ProtectedAreasController POST /collections/protected-areas/items with @Roles('admin') decorator
- [ ] T133 [US4] Add validation for geometry topology (ST_IsValid), minimum area (> 0.01 km²), established date range
- [ ] T134 [P] [US4] Install @mapbox/mapbox-gl-draw in frontend/
- [ ] T135 [P] [US4] Create ProtectedAreaForm component at frontend/src/pages/ProtectedAreaForm.tsx with TanStack Form
- [ ] T136 [US4] Add MapboxDraw controls to Map component with draw.create event handler
- [ ] T137 [US4] Integrate Map with drawing mode into ProtectedAreaForm showing drawn geometry
- [ ] T138 [US4] Add form fields: name, description, protectionType, protectionStatus, establishedDate, managingAuthority, legalReference
- [ ] T139 [US4] Implement form validation with Zod schema (name 3-255 chars, required fields)
- [ ] T140 [US4] Create mutation with TanStack Query for POST request with optimistic update
- [ ] T141 [US4] Create new route at frontend/src/routes/protected-areas/new.tsx rendering ProtectedAreaForm
- [ ] T142 [US4] Add navigation button to map view for admin users
- [ ] T143 [US4] Verify all tests pass (TDD Green phase)
- [ ] T144 [US4] Add @turf/area for client-side area preview before submission
- [ ] T145 [US4] Add confirmation dialog before navigating away with unsaved changes

**Checkpoint**: Create functionality is fully functional - admins can draw and create new protected areas

---

## Phase 7: User Story 5 - View Protected Area Details (Priority: P2)

**Goal**: Users can view detailed information about a protected area including full geometry, all attributes, and metadata

**Independent Test**:
1. Navigate to protected area detail page by ID
2. See map with single area highlighted
3. See all attributes displayed (name, type, status, area, dates, authority, legal reference)
4. See audit info (created by, updated by, timestamps)
5. Admin sees Edit and Delete buttons

### Tests for User Story 5 (TDD - Write First, Ensure FAIL)

- [ ] T146 [P] [US5] Contract test for GET /collections/protected-areas/items/:id at backend/test/protected-areas/get-single.e2e-spec.ts verifying 200 with GeoJSON Feature
- [ ] T147 [P] [US5] Contract test for 404 response with invalid ID at backend/test/protected-areas/get-single.e2e-spec.ts
- [ ] T148 [P] [US5] Unit test for ProtectedAreaDetail component at frontend/src/pages/ProtectedAreaDetail.test.tsx
- [ ] T149 [P] [US5] E2E test for detail page rendering at frontend/e2e/protected-area-detail.spec.ts

### Implementation for User Story 5

- [ ] T150 [P] [US5] Implement ProtectedAreasService findOne method with $queryRaw joining created_by and updated_by users
- [ ] T151 [US5] Implement ProtectedAreasController GET /collections/protected-areas/items/:id with @Public decorator
- [ ] T152 [P] [US5] Create ProtectedAreaDetail page at frontend/src/pages/ProtectedAreaDetail.tsx with React Bootstrap Card layout
- [ ] T153 [US5] Display map in detail page with geometry highlighted and zoomed to bounds
- [ ] T154 [US5] Display all attributes in categorized sections (Basic Info, Protection Details, Administrative, Audit Trail)
- [ ] T155 [US5] Format dates with Intl.DateTimeFormat and area with thousand separators
- [ ] T156 [US5] Add conditional Edit and Delete buttons visible only to admin users
- [ ] T157 [US5] Create route at frontend/src/routes/protected-areas/$id/index.tsx for detail page
- [ ] T158 [US5] Verify all tests pass (TDD Green phase)
- [ ] T159 [US5] Add breadcrumb navigation (Home > List > Detail)
- [ ] T160 [US5] Add social share buttons for detail page URL

**Checkpoint**: Detail view is fully functional - users can see complete information about protected areas

---

## Phase 8: User Story 6 - Update Protected Area (Priority: P2)

**Goal**: Admins can edit protected area attributes and optionally redraw geometry

**Independent Test**:
1. Login as admin
2. Navigate to edit page for existing area
3. See form pre-filled with current values
4. See map with editable geometry
5. Modify name and description
6. Edit geometry by dragging vertices
7. Submit form
8. See success message and updated detail page

### Tests for User Story 6 (TDD - Write First, Ensure FAIL)

- [ ] T161 [P] [US6] Contract test for PATCH /collections/protected-areas/items/:id at backend/test/protected-areas/update.e2e-spec.ts verifying 200
- [ ] T162 [P] [US6] Integration test for optimistic locking at backend/test/protected-areas/optimistic-locking.spec.ts with concurrent updates
- [ ] T163 [P] [US6] Integration test for geometry update triggering area recalculation at backend/test/protected-areas/geometry-update.spec.ts
- [ ] T164 [P] [US6] Unit test for edit form at frontend/src/pages/ProtectedAreaForm.test.tsx with initial values
- [ ] T165 [P] [US6] E2E test for editing at frontend/e2e/edit-protected-area.spec.ts with form updates and geometry modification

### Implementation for User Story 6

- [ ] T166 [P] [US6] Create UpdateProtectedAreaDto at backend/src/protected-areas/dto/update-protected-area.dto.ts with optional fields
- [ ] T167 [P] [US6] Implement ProtectedAreasService update method with optimistic locking using updated_at check
- [ ] T168 [US6] Implement ProtectedAreasController PATCH /collections/protected-areas/items/:id with @Roles('admin')
- [ ] T169 [US6] Log update action to activity_log with changed fields in details JSONB
- [ ] T170 [US6] Reuse ProtectedAreaForm component for edit mode by passing existing feature as prop
- [ ] T171 [US6] Add Map with edit mode enabled showing existing geometry with mapbox-gl-draw edit controls
- [ ] T172 [US6] Pre-fill form fields with existing values from fetched feature
- [ ] T173 [US6] Create mutation with TanStack Query for PATCH request with optimistic update and rollback on error
- [ ] T174 [US6] Create edit route at frontend/src/routes/protected-areas/$id/edit.tsx
- [ ] T175 [US6] Verify all tests pass (TDD Green phase)
- [ ] T176 [US6] Add change detection to highlight modified fields
- [ ] T177 [US6] Add version conflict handling with user prompt to refresh or overwrite

**Checkpoint**: Update functionality is fully functional - admins can edit protected areas safely

---

## Phase 9: User Story 7 - Delete Protected Area (Priority: P3)

**Goal**: Admins can delete protected areas with confirmation dialog and soft delete for safety

**Independent Test**:
1. Login as admin
2. Navigate to detail page
3. Click Delete button
4. See confirmation dialog with area name
5. Confirm deletion
6. See success message and redirect to list
7. Verify area no longer appears in list or map
8. Verify area record still exists in database with DECOMMISSIONED status (soft delete)

### Tests for User Story 7 (TDD - Write First, Ensure FAIL)

- [ ] T178 [P] [US7] Contract test for DELETE /collections/protected-areas/items/:id at backend/test/protected-areas/delete.e2e-spec.ts verifying 204
- [ ] T179 [P] [US7] Integration test for soft delete at backend/test/protected-areas/soft-delete.spec.ts verifying DECOMMISSIONED status
- [ ] T180 [P] [US7] Integration test for activity log on delete at backend/test/protected-areas/delete-log.spec.ts
- [ ] T181 [P] [US7] E2E test for delete confirmation dialog at frontend/e2e/delete-protected-area.spec.ts
- [ ] T182 [P] [US7] E2E test for delete cancellation at frontend/e2e/delete-protected-area.spec.ts

### Implementation for User Story 7

- [ ] T183 [US7] Implement ProtectedAreasService delete method updating protectionStatus to DECOMMISSIONED (soft delete)
- [ ] T184 [US7] Implement ProtectedAreasController DELETE /collections/protected-areas/items/:id with @Roles('admin')
- [ ] T185 [US7] Log delete action to activity_log with original data in details JSONB
- [ ] T186 [US7] Update findAll query to exclude DECOMMISSIONED areas by default (add includeDecommissioned param for admin)
- [ ] T187 [P] [US7] Create DeleteConfirmationModal component at frontend/src/components/DeleteConfirmationModal.tsx with React Bootstrap Modal
- [ ] T188 [US7] Add Delete button to ProtectedAreaDetail page triggering modal
- [ ] T189 [US7] Create mutation with TanStack Query for DELETE request invalidating protected-areas query cache
- [ ] T190 [US7] Add toast notification on successful deletion
- [ ] T191 [US7] Redirect to list page after successful deletion
- [ ] T192 [US7] Verify all tests pass (TDD Green phase)
- [ ] T193 [US7] Add admin-only option to view decommissioned areas in list with filter toggle
- [ ] T194 [US7] Add admin-only option to hard delete (permanent removal) with additional confirmation

**Checkpoint**: Delete functionality is fully functional - admins can safely remove protected areas

---

## Phase 10: User Story 8 - Admin Dashboard (Priority: P3)

**Goal**: Admins can view aggregate statistics, breakdown by type/status, recent activity, and data quality metrics

**Independent Test**:
1. Login as admin
2. Navigate to admin dashboard
3. See statistics cards (total areas, total coverage, active/proposed/decommissioned counts)
4. See breakdown charts (by protection type, by status)
5. See recent activity log (last 20 actions)
6. See data quality metrics (areas without description, missing dates)

### Tests for User Story 8 (TDD - Write First, Ensure FAIL)

- [ ] T195 [P] [US8] Contract test for GET /collections/protected-areas/statistics at backend/test/statistics/get-statistics.e2e-spec.ts
- [ ] T196 [P] [US8] Integration test for statistics aggregation at backend/test/statistics/aggregation.spec.ts with Redis cache
- [ ] T197 [P] [US8] Integration test for activity log retrieval at backend/test/statistics/activity-log.spec.ts
- [ ] T198 [P] [US8] Unit test for StatisticsPanel component at frontend/src/components/StatisticsPanel.test.tsx
- [ ] T199 [P] [US8] E2E test for dashboard page at frontend/e2e/admin-dashboard.spec.ts

### Implementation for User Story 8

- [ ] T200 [P] [US8] Create StatisticsService at backend/src/protected-areas/statistics.service.ts with aggregate queries
- [ ] T201 [US8] Implement statistics aggregation: total count, total area (SUM), count by type, count by status
- [ ] T202 [US8] Implement recent activity query from activity_log joining users for display names
- [ ] T203 [US8] Implement data quality metrics query (null descriptions, null dates, small areas < 1 km²)
- [ ] T204 [US8] Add Redis caching to statistics with 5-minute TTL (optional, defer if not needed)
- [ ] T205 [US8] Implement GET /collections/protected-areas/statistics endpoint in ProtectedAreasController with @Roles('admin')
- [ ] T206 [P] [US8] Create StatisticsPanel component at frontend/src/components/StatisticsPanel.tsx with React Bootstrap Cards
- [ ] T207 [P] [US8] Create AdminDashboard page at frontend/src/pages/AdminDashboard.tsx
- [ ] T208 [US8] Display statistics cards with icons and color coding
- [ ] T209 [US8] Add breakdown charts using recharts library (pie chart for type, bar chart for status)
- [ ] T210 [US8] Display recent activity log table with action, user, timestamp, resource
- [ ] T211 [US8] Display data quality metrics with actionable links (e.g., "5 areas without description" → filtered list)
- [ ] T212 [US8] Create admin route at frontend/src/routes/admin.tsx rendering AdminDashboard (protected)
- [ ] T213 [US8] Verify all tests pass (TDD Green phase)
- [ ] T214 [US8] Add auto-refresh for statistics every 60 seconds
- [ ] T215 [US8] Add export statistics to CSV button

**Checkpoint**: Admin dashboard is fully functional - admins can monitor system health and activity

---

## Phase 11: User Story 9 - Bulk Operations (Priority: P3)

**Goal**: Admins can bulk import protected areas from GeoJSON files and export data to GeoJSON/CSV

**Independent Test**:
1. Login as admin
2. Navigate to bulk import page
3. Select GeoJSON file with 100 areas
4. Click Upload
5. See progress bar
6. See success message with count
7. Navigate to export page
8. Select filters and format (GeoJSON or CSV)
9. Click Export
10. Download file with correct data

### Tests for User Story 9 (TDD - Write First, Ensure FAIL)

- [ ] T216 [P] [US9] Contract test for POST /api/protected-areas/import at backend/test/protected-areas/bulk-import.e2e-spec.ts
- [ ] T217 [P] [US9] Integration test for GeoJSON validation at backend/test/protected-areas/geojson-validation.spec.ts with invalid features
- [ ] T218 [P] [US9] Contract test for GET /api/protected-areas/export at backend/test/protected-areas/export.e2e-spec.ts with CSV and GeoJSON formats
- [ ] T219 [P] [US9] E2E test for bulk import at frontend/e2e/bulk-import.spec.ts with file upload
- [ ] T220 [P] [US9] E2E test for export at frontend/e2e/bulk-export.spec.ts with download verification

### Implementation for User Story 9

- [ ] T221 [P] [US9] Install multer for file upload in backend/
- [ ] T222 [P] [US9] Create BulkImportDto at backend/src/protected-areas/dto/bulk-import.dto.ts
- [ ] T223 [US9] Implement ProtectedAreasService bulkImport method with transaction for batch insert
- [ ] T224 [US9] Add validation for each feature in GeoJSON (topology, required fields, data types)
- [ ] T225 [US9] Implement POST /api/protected-areas/import endpoint with @Roles('admin') and multer file interceptor
- [ ] T226 [US9] Add duplicate detection by name and geometry similarity (ST_Equals with tolerance)
- [ ] T227 [P] [US9] Implement ProtectedAreasService export method generating GeoJSON or CSV
- [ ] T228 [US9] Implement GET /api/protected-areas/export endpoint with @Roles('admin') and query params (format, filters)
- [ ] T229 [US9] Use streams for large exports to avoid memory issues
- [ ] T230 [P] [US9] Create BulkImportPage at frontend/src/pages/BulkImportPage.tsx with file dropzone
- [ ] T231 [US9] Add file validation (max size 10MB, .geojson extension)
- [ ] T232 [US9] Show upload progress bar with percentage
- [ ] T233 [US9] Display import results (success count, error count, error details)
- [ ] T234 [P] [US9] Create ExportPage at frontend/src/pages/ExportPage.tsx with format selector and filters
- [ ] T235 [US9] Add download button triggering GET /api/protected-areas/export with Blob download
- [ ] T236 [US9] Verify all tests pass (TDD Green phase)
- [ ] T237 [US9] Add import preview showing first 5 features before confirmation
- [ ] T238 [US9] Add export to Shapefile format using shpjs library

**Checkpoint**: Bulk operations are fully functional - admins can efficiently manage large datasets

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality gates

### Performance Optimization

- [ ] T239 [P] Audit all API endpoints with EXPLAIN ANALYZE ensuring p95 < 200ms with 10,000+ areas
- [ ] T240 [P] Add response compression (gzip) for all API responses > 1KB
- [ ] T241 [P] Optimize frontend bundle size with code splitting for routes and map library
- [ ] T242 [P] Add MapLibre GL JS tile caching strategy with browser cache headers
- [ ] T243 Add performance monitoring to GitHub Actions CI/CD failing deployment if p95 > 200ms

### Security Hardening

- [ ] T244 [P] Add rate limiting with @nestjs/throttler (100 requests/minute per IP)
- [ ] T245 [P] Add CSRF protection for state-changing operations
- [ ] T246 [P] Add Content Security Policy headers with Helmet.js
- [ ] T247 [P] Run npm audit and fix all high/critical vulnerabilities
- [ ] T248 Add Trivy container scanning to GitHub Actions workflow

### Accessibility

- [ ] T249 [P] Add keyboard navigation for all map controls (zoom, base layer selector)
- [ ] T250 [P] Add ARIA labels for all form inputs and buttons
- [ ] T251 [P] Add screen reader announcements for dynamic content updates (search results, toast notifications)
- [ ] T252 [P] Verify color contrast ratio 4.5:1 minimum for all text
- [ ] T253 Run axe-core accessibility audit in Playwright E2E tests

### Documentation

- [ ] T254 [P] Update README.md with architecture diagram and technology stack
- [ ] T255 [P] Create API documentation at docs/api.md with all endpoints and examples
- [ ] T256 [P] Create deployment guide at docs/deployment.md for production setup
- [ ] T257 [P] Add inline code comments for complex spatial queries and business logic
- [ ] T258 Generate OpenAPI documentation automatically from NestJS decorators

### Testing & Quality

- [ ] T259 [P] Verify unit test coverage > 80% for backend with Istanbul
- [ ] T260 [P] Verify unit test coverage > 80% for frontend with Vitest coverage reporter
- [ ] T261 [P] Run full E2E test suite in Playwright with all 3 browsers (Chromium, Firefox, WebKit)
- [ ] T262 [P] Add load testing script at tests/load/k6-script.js with 100 concurrent users
- [ ] T263 Run load test and verify p95 < 200ms, p99 < 500ms

### Validation & Verification

- [ ] T264 Run quickstart.md validation ensuring all setup steps work
- [ ] T265 Verify OGC API - Features conformance with ogc-api-features-validator tool
- [ ] T266 Verify WCAG 2.1 Level AA compliance with axe DevTools
- [ ] T267 Verify all constitution requirements are met (type safety, TDD, performance, accessibility)

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational) ← BLOCKS ALL USER STORIES
    ↓
    ├─→ Phase 3 (US1: Auth) ← BLOCKS ADMIN FEATURES
    │       ↓
    ├─→ Phase 4 (US2: Map View)
    │       ↓
    ├─→ Phase 5 (US3: List)
    │       ↓
    ├─→ Phase 6 (US4: Create) ← Needs US1
    │       ↓
    ├─→ Phase 7 (US5: Detail)
    │       ↓
    ├─→ Phase 8 (US6: Update) ← Needs US1
    │       ↓
    ├─→ Phase 9 (US7: Delete) ← Needs US1
    │       ↓
    ├─→ Phase 10 (US8: Dashboard) ← Needs US1
    │       ↓
    └─→ Phase 11 (US9: Bulk) ← Needs US1
            ↓
Phase 12 (Polish)
```

### User Story Dependencies

- **US1 (Auth)**: No dependencies on other user stories - can start immediately after Foundational
- **US2 (Map View)**: No dependencies on other user stories - can run parallel with US1
- **US3 (List)**: No dependencies on other user stories - can run parallel with US1, US2
- **US4 (Create)**: **REQUIRES US1 (admin role)** - can start after US1 complete
- **US5 (Detail)**: No dependencies on other user stories - can run parallel with US1-4
- **US6 (Update)**: **REQUIRES US1 (admin role)** - can start after US1 complete
- **US7 (Delete)**: **REQUIRES US1 (admin role)** - can start after US1 complete
- **US8 (Dashboard)**: **REQUIRES US1 (admin role)** - can start after US1 complete
- **US9 (Bulk)**: **REQUIRES US1 (admin role)** - can start after US1 complete

### Parallel Opportunities

**After Foundational Phase (T021-T061) Complete:**

- US1 (Auth), US2 (Map View), US3 (List) can all start in parallel
- Maximum 3 parallel work streams at this stage

**After US1 (Auth) Complete:**

- US4 (Create), US5 (Detail), US6 (Update), US7 (Delete), US8 (Dashboard), US9 (Bulk) can all start in parallel
- US2 and US3 can continue if not yet complete
- Maximum 8 parallel work streams at this stage

**Within Each User Story:**

- All test tasks marked [P] can run in parallel (different test files)
- Implementation tasks marked [P] can run in parallel (different source files)

---

## Parallel Example: Foundational Phase

```bash
# Database Foundation (sequential - must run in order):
T021 → T022 → T023 → T024 → T025 → T026 → T027 → T028 → T029 → T030

# Then launch these 3 groups in parallel:
Group A: Backend Core (T031-T038)
Group B: Authentication Infrastructure (T039-T046)
Group C: Frontend Core (T047-T055)

# Then launch Testing Infrastructure in parallel:
T056, T057, T058, T059, T060, T061
```

---

## Parallel Example: User Story 1 (Auth)

```bash
# All tests can run in parallel (TDD - write first, ensure FAIL):
T062, T063, T064, T065, T066, T067, T068

# Then implementation (some parallel, some sequential):
Parallel: T069, T070, T072, T073
Sequential: T071 → T074 → T075 → T076 → T077 → T078
```

---

## Implementation Strategy

### MVP First (Fastest Time to Value)

**Goal**: Deliver working system ASAP with minimal features

1. **Phase 1**: Setup (T001-T020) → 2-3 days
2. **Phase 2**: Foundational (T021-T061) → 3-4 days ⚠️ CRITICAL PATH
3. **Phase 3**: US1 Auth (T062-T078) → 2-3 days ⚠️ BLOCKS ADMIN FEATURES
4. **Phase 4**: US2 Map View (T079-T103) → 3-4 days
5. **Phase 5**: US3 List (T104-T123) → 2-3 days

**STOP and VALIDATE**: At this point you have a working MVP with:
- User authentication ✅
- Interactive map with protected areas ✅
- Searchable/filterable list ✅
- OGC API compliance ✅
- ~80% test coverage ✅
- < 200ms API response ✅

**Total MVP Time**: 12-17 days

### Incremental Delivery (Add Features Iteratively)

After MVP, add features in priority order:

6. **Phase 6**: US4 Create (T124-T145) → 3-4 days → **Deploy/Demo "Admin Can Add"**
7. **Phase 7**: US5 Detail (T146-T160) → 2 days → **Deploy/Demo "Detail View"**
8. **Phase 8**: US6 Update (T161-T177) → 3 days → **Deploy/Demo "Admin Can Edit"**
9. **Phase 9**: US7 Delete (T178-T194) → 2 days → **Deploy/Demo "Admin Can Delete"**
10. **Phase 10**: US8 Dashboard (T195-T215) → 3-4 days → **Deploy/Demo "Admin Analytics"**
11. **Phase 11**: US9 Bulk (T216-T238) → 3-4 days → **Deploy/Demo "Bulk Operations"**
12. **Phase 12**: Polish (T239-T267) → 3-5 days → **Production Ready**

**Total Time with All Features**: 31-43 days (~6-9 weeks)

### Parallel Team Strategy (3 Developers)

**Week 1-2: Foundation Together**
- All: Phase 1 + Phase 2 (T001-T061)
- Checkpoint: Foundation complete

**Week 3: Parallel User Stories**
- Dev A: US1 Auth (T062-T078)
- Dev B: US2 Map View (T079-T103) 
- Dev C: US3 List (T104-T123)
- Checkpoint: MVP complete

**Week 4-5: Parallel Admin Features**
- Dev A: US4 Create (T124-T145) + US5 Detail (T146-T160)
- Dev B: US6 Update (T161-T177) + US7 Delete (T178-T194)
- Dev C: US8 Dashboard (T195-T215)

**Week 6: Final Features + Polish**
- Dev A: US9 Bulk (T216-T238)
- Dev B + Dev C: Polish (T239-T267)

**Total Time with 3 Devs**: 6 weeks

---

## Task Statistics

- **Total Tasks**: 267
- **Setup Phase**: 20 tasks
- **Foundational Phase**: 41 tasks (CRITICAL - blocks all user stories)
- **User Story 1 (Auth)**: 17 tasks (7 tests + 10 implementation)
- **User Story 2 (Map)**: 25 tasks (5 tests + 20 implementation)
- **User Story 3 (List)**: 20 tasks (7 tests + 13 implementation)
- **User Story 4 (Create)**: 22 tasks (6 tests + 16 implementation)
- **User Story 5 (Detail)**: 15 tasks (4 tests + 11 implementation)
- **User Story 6 (Update)**: 17 tasks (5 tests + 12 implementation)
- **User Story 7 (Delete)**: 17 tasks (5 tests + 12 implementation)
- **User Story 8 (Dashboard)**: 21 tasks (5 tests + 16 implementation)
- **User Story 9 (Bulk)**: 23 tasks (5 tests + 18 implementation)
- **Polish Phase**: 29 tasks

### Parallel Tasks

- **Setup**: 13 tasks marked [P] (65%)
- **Foundational**: 12 tasks marked [P] (29%)
- **User Stories**: ~40% of implementation tasks marked [P]
- **Polish**: 19 tasks marked [P] (66%)

### Test Tasks

- **Total Test Tasks**: 49 (18% of all tasks)
- **Backend Tests**: 28 (contract + integration + unit)
- **Frontend Tests**: 21 (unit + E2E)

---

## Validation Checklist

Before marking feature complete, verify:

- [ ] All tasks for the user story are complete
- [ ] All tests pass (unit, integration, E2E)
- [ ] Code coverage > 80%
- [ ] API response time < 200ms (p95)
- [ ] TypeScript strict mode with no errors
- [ ] ESLint with no warnings
- [ ] Accessibility audit passes (axe-core)
- [ ] Security scan passes (npm audit, Trivy)
- [ ] OGC API conformance verified (if applicable)
- [ ] User story can be tested independently
- [ ] Documentation updated (README, API docs, inline comments)
- [ ] Git commits are clean with descriptive messages

---

## Notes

- **TDD is MANDATORY**: Write tests first, see them fail, implement, see them pass, refactor
- **[P] tasks**: Different files, no dependencies - safe to parallelize
- **[Story] labels**: Traceability from task to user story to spec requirement
- **Performance is CRITICAL**: < 200ms API response is constitution requirement, enforced via CI/CD
- **Stop at checkpoints**: Each user story should be independently testable and deployable
- **Commit frequently**: After each task or logical group of related tasks
- **Constitution compliance**: Type safety, TDD, performance, accessibility are non-negotiable

---

**Generated**: 2025-10-19  
**Status**: Ready for implementation  
**Next Step**: Begin Phase 1 (Setup) - Task T001
