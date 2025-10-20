# Tasks: Protected Lands GIS Application

**Input**: Design documents from `.specify/specs/` and `.specify/plans/`
**Prerequisites**: implementation-plan.md, protected-lands-gis-app.md

**Development Approach**: Test-Driven Development (TDD) - MANDATORY
**API Standard**: OGC API - Features (Part 1: Core, Part 2: CRS) - COMPLIANT
**CI/CD**: GitHub Actions with Docker containers and Playwright E2E testing

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- **Backend**: `backend/src/`, `backend/test/`
- **Frontend**: `frontend/src/`, `frontend/e2e/`
- **Infrastructure**: `docker/`, `.github/workflows/`

---

## Phase 1: Setup (Week 1 - Days 1-2)

**Purpose**: Project initialization, development environment, and CI/CD foundation

### T001 - T010: Project Structure & Infrastructure

- [ ] T001 Create repository structure with backend/, frontend/, docker/, .github/ directories
- [ ] T002 [P] Initialize backend NestJS project with pnpm in backend/
- [ ] T003 [P] Initialize frontend React 19 + Vite 7 project with pnpm in frontend/
- [ ] T004 [P] Create docker/docker-compose.yml with PostgreSQL 18 + PostGIS 3.5 and Keycloak 26.0
- [ ] T005 [P] Create docker/postgres/init.sql with PostGIS extension and Keycloak database
- [ ] T006 Create backend/.env template with DATABASE_URL, KEYCLOAK_URL, JWT_SECRET
- [ ] T007 Create frontend/.env template with VITE_API_URL, VITE_KEYCLOAK_URL
- [ ] T008 Start Docker services and verify PostgreSQL + PostGIS + Keycloak are running
- [ ] T009 Create .github/workflows/ci-cd.yml with lint, test, build, e2e, security-scan jobs
- [ ] T010 Create .github/workflows/pr-checks.yml with PR title validation and TDD enforcement

### T011 - T020: Backend Dependencies & Configuration

- [ ] T011 [P] Install backend core dependencies: Prisma 6, @nestjs/config, @nestjs/swagger in backend/
- [ ] T012 [P] Install backend Keycloak integration: keycloak-connect, nest-keycloak-connect in backend/
- [ ] T013 [P] Install backend spatial libraries: @turf/turf, wellknown, geojson, proj4 in backend/
- [ ] T014 [P] Install backend testing dependencies: jest, @nestjs/testing, supertest in backend/
- [ ] T015 [P] Initialize Prisma with `npx prisma init` in backend/
- [ ] T016 Create backend/prisma/schema.prisma with PostGIS extensions configuration
- [ ] T017 Create backend/tsconfig.json with strict TypeScript configuration
- [ ] T018 Create backend/.eslintrc.js with NestJS linting rules
- [ ] T019 Create backend/.prettierrc with formatting rules
- [ ] T020 Configure backend/nest-cli.json with proper build settings

### T021 - T030: Frontend Dependencies & Configuration

- [ ] T021 [P] Install frontend React 19 and upgrade to Vite 7 in frontend/
- [ ] T022 [P] Install TanStack suite: react-router, react-query, react-table, react-form in frontend/
- [ ] T023 [P] Install MapLibre GL JS 5.x and @mapbox/mapbox-gl-draw in frontend/
- [ ] T024 [P] Install React Bootstrap 2.x, bootstrap, react-icons, sass in frontend/
- [ ] T025 [P] Install Keycloak JS adapter: keycloak-js in frontend/
- [ ] T026 [P] Install frontend testing: vitest, @testing-library/react, Playwright in frontend/
- [ ] T027 Create frontend/vite.config.ts with Vite 7 configuration
- [ ] T028 Create frontend/vitest.config.ts with test coverage settings
- [ ] T029 Create frontend/playwright.config.ts with multi-browser E2E configuration
- [ ] T030 Create frontend/tsr.config.json for TanStack Router code generation

### T031 - T035: Keycloak Configuration

- [ ] T031 Access Keycloak admin console at http://localhost:8080 and login with admin/admin
- [ ] T032 Create protected-lands realm in Keycloak
- [ ] T033 Create admin and viewer roles in protected-lands realm
- [ ] T034 Create protected-lands-api client (confidential) with proper redirect URIs
- [ ] T035 Create protected-lands-frontend client (public) with proper redirect URIs and CORS settings

**Checkpoint**: Development environment ready, CI/CD workflows in place

---

## Phase 2: Foundational (Week 1-2)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### T036 - T050: Database Schema & Prisma Setup (TDD)

- [ ] T036 [P] Write test for Prisma connection in backend/src/database/prisma.service.spec.ts
- [ ] T037 Create backend/src/database/prisma.service.ts with connection management
- [ ] T038 Create backend/src/database/prisma.module.ts as global module
- [ ] T039 Define ProtectionType enum in backend/prisma/schema.prisma
- [ ] T040 Define ProtectionStatus enum in backend/prisma/schema.prisma
- [ ] T041 Define ProtectedArea model with PostGIS geometry in backend/prisma/schema.prisma
- [ ] T042 Add spatial indexes (GIST) and regular indexes to schema
- [ ] T043 Run `npx prisma migrate dev --name init` to create initial migration
- [ ] T044 Run `npx prisma generate` to generate Prisma Client
- [ ] T045 Create backend/prisma/seed.ts with sample protected area data
- [ ] T046 Test Prisma connection and verify PostGIS extension
- [ ] T047 Open Prisma Studio with `npx prisma studio` and verify schema
- [ ] T048 [P] Write database migration tests in backend/test/migrations.spec.ts
- [ ] T049 [P] Write spatial query tests in backend/test/spatial.spec.ts
- [ ] T050 Update backend/.env with DATABASE_URL connection string

### T051 - T065: Authentication & Authorization (TDD)

- [ ] T051 [P] Write auth module tests in backend/src/auth/auth.module.spec.ts
- [ ] T052 Create backend/src/auth/auth.module.ts with Keycloak integration
- [ ] T053 Configure KeycloakConnectModule with environment variables
- [ ] T054 [P] Write Roles decorator tests in backend/src/common/decorators/roles.decorator.spec.ts
- [ ] T055 [P] Create backend/src/common/decorators/roles.decorator.ts
- [ ] T056 [P] Create backend/src/common/decorators/public.decorator.ts
- [ ] T057 [P] Create backend/src/common/decorators/current-user.decorator.ts
- [ ] T058 Setup ResourceGuard and RoleGuard as global guards
- [ ] T059 [P] Write auth E2E tests in backend/test/auth.e2e-spec.ts
- [ ] T060 Test admin role-based access control
- [ ] T061 Test token refresh mechanism
- [ ] T062 Test unauthorized access scenarios
- [ ] T063 [P] Create frontend/src/contexts/KeycloakContext.tsx with Keycloak provider
- [ ] T064 Implement token refresh logic every 60 seconds
- [ ] T065 Create frontend/src/services/api.ts with Axios interceptor for JWT tokens

### T066 - T080: OGC API Compliance Layer (TDD)

- [ ] T066 [P] Write OGC landing page tests in backend/test/ogc-api.e2e-spec.ts
- [ ] T067 [P] Write OGC conformance tests in backend/test/ogc-api.e2e-spec.ts
- [ ] T068 [P] Write OGC collections tests in backend/test/ogc-api.e2e-spec.ts
- [ ] T069 Create backend/src/ogc/ogc.controller.ts with landing page endpoint
- [ ] T070 Implement GET / endpoint returning OGC landing page with links
- [ ] T071 Implement GET /conformance endpoint with OGC conformance classes
- [ ] T072 Implement GET /collections endpoint listing protected-areas collection
- [ ] T073 Implement GET /collections/protected-areas endpoint with metadata
- [ ] T074 Create backend/src/ogc/dto/ogc-query.dto.ts with bbox, limit, offset, crs params
- [ ] T075 Add validation for OGC query parameters (limit 1-10000)
- [ ] T076 Create backend/src/ogc/ogc.module.ts and register controller
- [ ] T077 Test OGC landing page returns proper links structure
- [ ] T078 Test conformance endpoint includes required OGC conformance classes
- [ ] T079 Test collections endpoint returns GeoJSON-compliant metadata
- [ ] T080 Register OgcModule in backend/src/app.module.ts

### T081 - T095: Application Bootstrap & Configuration

- [ ] T081 Update backend/src/main.ts with CORS, validation pipe, and Prisma hooks
- [ ] T082 Configure Swagger/OpenAPI 3.0 in backend/src/main.ts with OGC tags
- [ ] T083 Set proper API title, description, version for OGC compliance
- [ ] T084 Add OpenAPI servers (development, production)
- [ ] T085 Test Swagger UI accessible at http://localhost:3000/api
- [ ] T086 [P] Create frontend/src/App.tsx with QueryClient and KeycloakProvider
- [ ] T087 Configure React Query with proper staleTime and gcTime
- [ ] T088 Setup TanStack Router with context including auth
- [ ] T089 [P] Create frontend/src/styles/custom.scss with Bootstrap theme overrides
- [ ] T090 Import Bootstrap CSS and custom SCSS in App.tsx
- [ ] T091 [P] Create frontend/src/routes/__root.tsx with Outlet and Router DevTools
- [ ] T092 [P] Create frontend/src/test/setup.ts for Vitest
- [ ] T093 Configure jsdom environment for component testing
- [ ] T094 [P] Write smoke test for App.tsx in frontend/src/App.test.tsx
- [ ] T095 Test frontend boots without errors

### T096 - T100: CI/CD Pipeline Validation

- [ ] T096 Push code to GitHub and verify lint job passes
- [ ] T097 Verify backend-tests job runs with PostgreSQL service
- [ ] T098 Verify frontend-tests job runs unit tests
- [ ] T099 Verify Docker build job creates backend and frontend images
- [ ] T100 Test branch protection rules enforce required checks

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Protected Areas on Map (Priority: P1) 🎯 MVP

**Goal**: Users can view all protected areas on an interactive map with popups showing basic information

**Independent Test**: Navigate to homepage, verify map loads, verify protected areas display as polygons, click polygon to see popup with name, type, and area

### T101 - T115: Backend API - Get Protected Areas (TDD)

- [ ] T101 [P] [US1] Write service test for getOgcFeatures in backend/src/protected-areas/protected-areas.service.spec.ts
- [ ] T102 [P] [US1] Write controller test for GET /collections/protected-areas/items in backend/src/protected-areas/protected-areas.controller.spec.ts
- [ ] T103 [P] [US1] Write E2E test for OGC Features endpoint in backend/test/ogc-features.e2e-spec.ts
- [ ] T104 [P] [US1] Create backend/src/protected-areas/protected-areas.service.ts with PrismaService injection
- [ ] T105 [US1] Implement getOgcFeatures() method with bbox filtering, pagination, GeoJSON response
- [ ] T106 [US1] Implement spatial query using ST_AsGeoJSON for geometry conversion
- [ ] T107 [US1] Add support for limit and offset parameters per OGC spec
- [ ] T108 [US1] Transform database results to GeoJSON FeatureCollection
- [ ] T109 [P] [US1] Create backend/src/protected-areas/protected-areas.controller.ts
- [ ] T110 [US1] Implement GET /collections/protected-areas/items with OgcQueryDto
- [ ] T111 [US1] Build OGC-compliant response with numberMatched, numberReturned, timeStamp
- [ ] T112 [US1] Add self, collection, next, prev links to response
- [ ] T113 [US1] Set Content-Type header to application/geo+json
- [ ] T114 [US1] Create backend/src/protected-areas/protected-areas.module.ts with Prisma dependency
- [ ] T115 [US1] Register ProtectedAreasModule in app.module.ts

### T116 - T130: Frontend Map Component (TDD)

- [ ] T116 [P] [US1] Write Map component test in frontend/src/components/Map.test.tsx
- [ ] T117 [P] [US1] Create frontend/src/components/Map.tsx with MapLibre GL initialization
- [ ] T118 [US1] Add map container ref and initialize MapLibre map on mount
- [ ] T119 [US1] Configure map with center [0, 20], zoom 2, demotiles style
- [ ] T120 [US1] Add NavigationControl (zoom buttons) to top-right
- [ ] T121 [US1] Add ScaleControl to bottom-left
- [ ] T122 [US1] Create protected-areas GeoJSON source
- [ ] T123 [US1] Add fill layer for protected areas with color #088, opacity 0.4
- [ ] T124 [US1] Add outline layer for protected areas with line width 2
- [ ] T125 [US1] Implement click handler on fill layer to show popup
- [ ] T126 [US1] Create popup with name, protectionType, areaSqKm from feature properties
- [ ] T127 [US1] Add mouseenter/mouseleave handlers for cursor pointer
- [ ] T128 [US1] Implement cleanup on unmount to remove map
- [ ] T129 [US1] Accept protectedAreas prop and update source data on change
- [ ] T130 [US1] Import MapLibre CSS in component

### T131 - T145: Frontend Data Fetching (TDD)

- [ ] T131 [P] [US1] Write protectedAreasService test in frontend/src/services/protectedAreasService.test.ts
- [ ] T132 [P] [US1] Create frontend/src/services/protectedAreasService.ts with TypeScript interfaces
- [ ] T133 [US1] Define ProtectedArea, QueryParams, PaginatedResponse interfaces
- [ ] T134 [US1] Implement getAll() method calling /collections/protected-areas/items
- [ ] T135 [US1] Implement getByBoundingBox() for spatial queries
- [ ] T136 [P] [US1] Write useProtectedAreas hook test in frontend/src/hooks/useProtectedAreas.test.ts
- [ ] T137 [P] [US1] Create frontend/src/hooks/useProtectedAreas.ts with TanStack Query
- [ ] T138 [US1] Create protectedAreasQueryOptions factory for type-safe queries
- [ ] T139 [US1] Implement useProtectedAreas() hook with query options
- [ ] T140 [US1] Configure staleTime (1 minute) and caching strategy
- [ ] T141 [P] [US1] Write MapView page test in frontend/src/pages/MapView.test.tsx
- [ ] T142 [P] [US1] Create frontend/src/pages/MapView.tsx with map display
- [ ] T143 [US1] Use useSuspenseQuery to fetch protected areas
- [ ] T144 [US1] Transform API response to GeoJSON features for map
- [ ] T145 [US1] Add login button when not authenticated, admin button when authenticated

### T146 - T155: Frontend Routing & UI

- [ ] T146 [P] [US1] Create frontend/src/routes/index.tsx for map view route
- [ ] T147 [P] [US1] Run `pnpm run routes:generate` to generate route tree
- [ ] T148 [US1] Add loading spinner component using React Bootstrap
- [ ] T149 [US1] Create MapViewLoading component for Suspense fallback
- [ ] T150 [US1] Test map loads on homepage at http://localhost:5173
- [ ] T151 [US1] Verify protected areas display as colored polygons
- [ ] T152 [US1] Verify popup shows on click with correct information
- [ ] T153 [US1] Verify map controls (zoom, scale) work correctly
- [ ] T154 [US1] Test responsive layout on mobile/tablet
- [ ] T155 [US1] Verify OGC GeoJSON response format is correct

### T156 - T160: E2E Tests for User Story 1

- [ ] T156 [P] [US1] Create frontend/e2e/map-view.spec.ts with Playwright tests
- [ ] T157 [US1] Test map loads on homepage and displays protected areas
- [ ] T158 [US1] Test clicking on protected area shows popup
- [ ] T159 [US1] Test popup contains name, protection type, and area
- [ ] T160 [US1] Test map controls (zoom in/out, pan) work correctly

**Checkpoint**: User Story 1 complete - Users can view protected areas on map ✅

---

## Phase 4: User Story 2 - Search & Filter Protected Areas (Priority: P2)

**Goal**: Users can search for protected areas by name and filter by type/status

**Independent Test**: On map page, use search bar to find areas by name, use filters to show only specific protection types or statuses

### T161 - T175: Backend Search & Filter API (TDD)

- [ ] T176 [P] [US2] Write service test for search/filter in backend/src/protected-areas/protected-areas.service.spec.ts
- [ ] T162 [P] [US2] Write controller test for search params in backend/src/protected-areas/protected-areas.controller.spec.ts
- [ ] T163 [P] [US2] Write E2E test for search by name in backend/test/protected-areas-search.e2e-spec.ts
- [ ] T164 [P] [US2] Write E2E test for filter by type in backend/test/protected-areas-filter.e2e-spec.ts
- [ ] T165 [US2] Extend OgcQueryDto to include search parameter in backend/src/ogc/dto/ogc-query.dto.ts
- [ ] T166 [US2] Add protectionType and protectionStatus filter parameters to OgcQueryDto
- [ ] T167 [US2] Update getOgcFeatures() to support search query (ILIKE name or description)
- [ ] T168 [US2] Add WHERE clause for protection type filtering
- [ ] T169 [US2] Add WHERE clause for protection status filtering
- [ ] T170 [US2] Combine filters with AND logic in SQL query
- [ ] T171 [US2] Test search returns partial matches case-insensitive
- [ ] T172 [US2] Test filter by NATIONAL_PARK returns only national parks
- [ ] T173 [US2] Test filter by ACTIVE status returns only active areas
- [ ] T174 [US2] Test combined search + filter works correctly
- [ ] T175 [US2] Verify OGC compliance maintained with new parameters

### T176 - T190: Frontend Search Component (TDD)

- [ ] T176 [P] [US2] Write SearchBar component test in frontend/src/components/SearchBar.test.tsx
- [ ] T177 [P] [US2] Create frontend/src/components/SearchBar.tsx with React Bootstrap InputGroup
- [ ] T178 [US2] Add search icon from react-icons (FaSearch)
- [ ] T179 [US2] Add controlled input with debounce (500ms)
- [ ] T180 [US2] Emit search query on change via callback prop
- [ ] T181 [US2] Add clear button when search has value
- [ ] T182 [P] [US2] Write FilterPanel component test in frontend/src/components/FilterPanel.test.tsx
- [ ] T183 [P] [US2] Create frontend/src/components/FilterPanel.tsx with dropdowns
- [ ] T184 [US2] Add Protection Type dropdown with all enum values
- [ ] T185 [US2] Add Protection Status dropdown with Active/Proposed/Decommissioned
- [ ] T186 [US2] Style with React Bootstrap Form components
- [ ] T187 [US2] Emit filter changes via callback props
- [ ] T188 [US2] Add "Clear Filters" button
- [ ] T189 [US2] Update MapView to include SearchBar and FilterPanel
- [ ] T190 [US2] Position search/filters in top-left overlay on map

### T191 - T200: Frontend Search Integration (TDD)

- [ ] T191 [US2] Update useProtectedAreas hook to accept search and filter parameters
- [ ] T192 [US2] Add useState for search term in MapView
- [ ] T193 [US2] Add useState for protectionType filter in MapView
- [ ] T194 [US2] Add useState for protectionStatus filter in MapView
- [ ] T195 [US2] Pass search/filter state to useProtectedAreas hook
- [ ] T196 [US2] Update map when search/filter results change
- [ ] T197 [US2] Test searching for "Yellowstone" filters map to matching areas
- [ ] T198 [US2] Test filtering by Wildlife Sanctuary shows only sanctuaries
- [ ] T199 [US2] Test clearing filters shows all areas again
- [ ] T200 [US2] Verify URL updates with search params (optional enhancement)

### T201 - T205: E2E Tests for User Story 2

- [ ] T201 [P] [US2] Create frontend/e2e/search-filter.spec.ts with search tests
- [ ] T202 [US2] Test typing in search bar filters map results
- [ ] T203 [US2] Test selecting protection type from dropdown filters results
- [ ] T204 [US2] Test combined search and filter works correctly
- [ ] T205 [US2] Test clearing filters restores all results

**Checkpoint**: User Story 2 complete - Search and filter functionality working ✅

---

## Phase 5: User Story 3 - View Area Statistics (Priority: P2)

**Goal**: Users can view statistics about protected areas (total count, total area, breakdown by type)

**Independent Test**: Navigate to homepage, verify statistics panel shows total areas, total sq km, and breakdown by protection type

### T206 - T220: Backend Statistics API (TDD)

- [ ] T206 [P] [US3] Write service test for getStatistics in backend/src/protected-areas/protected-areas.service.spec.ts
- [ ] T207 [P] [US3] Write controller test for statistics endpoint in backend/src/protected-areas/protected-areas.controller.spec.ts
- [ ] T208 [P] [US3] Write E2E test for GET /collections/protected-areas/statistics in backend/test/statistics.e2e-spec.ts
- [ ] T209 [US3] Implement getStatistics() method in protected-areas.service.ts
- [ ] T210 [US3] Query total count using prisma.protectedArea.count()
- [ ] T211 [US3] Query total area using SUM(area_sq_km) with $queryRaw
- [ ] T212 [US3] Query breakdown by type using GROUP BY protection_type
- [ ] T213 [US3] Return statistics object with total, totalArea, byType array
- [ ] T214 [US3] Add GET /collections/protected-areas/statistics endpoint to controller
- [ ] T215 [US3] Mark endpoint as @Public() for unauthenticated access
- [ ] T216 [US3] Test statistics returns correct total count
- [ ] T217 [US3] Test total area calculation is accurate
- [ ] T218 [US3] Test byType breakdown includes all protection types
- [ ] T219 [US3] Test endpoint returns JSON with proper structure
- [ ] T220 [US3] Verify statistics update when areas are added/deleted

### T221 - T235: Frontend Statistics Display (TDD)

- [ ] T221 [P] [US3] Write useStatistics hook test in frontend/src/hooks/useProtectedAreas.test.ts
- [ ] T222 [P] [US3] Create statisticsQueryOptions factory with 5-minute staleTime
- [ ] T223 [US3] Implement useStatistics() hook using TanStack Query
- [ ] T224 [US3] Add getStatistics() to protectedAreasService
- [ ] T225 [P] [US3] Write StatisticsPanel component test in frontend/src/components/StatisticsPanel.test.tsx
- [ ] T226 [P] [US3] Create frontend/src/components/StatisticsPanel.tsx with React Bootstrap Card
- [ ] T227 [US3] Display total areas count with FaMapMarkedAlt icon
- [ ] T228 [US3] Display total area in sq km with formatting (thousands separator)
- [ ] T229 [US3] Display breakdown by type in table or list format
- [ ] T230 [US3] Add loading skeleton while fetching statistics
- [ ] T231 [US3] Add error handling for failed statistics fetch
- [ ] T232 [US3] Style statistics panel with Bootstrap classes
- [ ] T233 [US3] Add statistics panel to MapView in right sidebar
- [ ] T234 [US3] Make panel collapsible on mobile devices
- [ ] T235 [US3] Test statistics update when map filters change (optional)

### T236 - T240: E2E Tests for User Story 3

- [ ] T236 [P] [US3] Create frontend/e2e/statistics.spec.ts with statistics tests
- [ ] T237 [US3] Test statistics panel displays on homepage
- [ ] T238 [US3] Test total areas count is visible and correct
- [ ] T239 [US3] Test total area in sq km is displayed
- [ ] T240 [US3] Test breakdown by protection type shows all types

**Checkpoint**: User Story 3 complete - Statistics dashboard working ✅

---

## Phase 6: User Story 4 - Admin Login & Authentication (Priority: P1)

**Goal**: Administrators can log in using Keycloak and access admin-only features

**Independent Test**: Navigate to homepage, click Login button, authenticate with Keycloak, verify admin buttons appear

### T241 - T255: Frontend Authentication UI (TDD)

- [ ] T241 [P] [US4] Write login flow test in frontend/e2e/auth.spec.ts
- [ ] T242 [P] [US4] Write KeycloakContext test in frontend/src/contexts/KeycloakContext.test.tsx
- [ ] T243 [US4] Verify KeycloakProvider initializes Keycloak client correctly
- [ ] T244 [US4] Test authenticated state updates when user logs in
- [ ] T245 [US4] Test hasRole() function works for admin role
- [ ] T246 [US4] Test token refresh mechanism triggers every 60s
- [ ] T247 [P] [US4] Write ProtectedRoute component test in frontend/src/components/ProtectedRoute.test.tsx
- [ ] T248 [P] [US4] Create frontend/src/components/ProtectedRoute.tsx with auth check
- [ ] T249 [US4] Show loading state while auth is initializing
- [ ] T250 [US4] Redirect to /login if not authenticated
- [ ] T251 [US4] Check roles if provided and redirect to /unauthorized if missing
- [ ] T252 [US4] Render children if authenticated and authorized
- [ ] T253 [US4] Update MapView login button to trigger keycloak.login()
- [ ] T254 [US4] Add logout button for authenticated users
- [ ] T255 [US4] Test Axios interceptor adds Bearer token to requests

### T256 - T265: Frontend Protected Routes

- [ ] T256 [P] [US4] Create frontend/src/routes/admin.tsx with admin dashboard route
- [ ] T257 [US4] Add beforeLoad hook to check authentication
- [ ] T258 [US4] Add role check for admin role in beforeLoad
- [ ] T259 [US4] Redirect to /login if not authenticated
- [ ] T260 [US4] Redirect to /unauthorized if not admin
- [ ] T261 [P] [US4] Create frontend/src/routes/protected-areas.tsx for areas list route
- [ ] T262 [US4] Add same auth checks as admin route
- [ ] T263 [P] [US4] Create frontend/src/pages/Login.tsx with message and login button
- [ ] T264 [P] [US4] Create frontend/src/pages/Unauthorized.tsx with error message
- [ ] T265 [US4] Test protected routes redirect correctly

### T266 - T270: E2E Tests for User Story 4

- [ ] T266 [US4] Test login button displays when not authenticated
- [ ] T267 [US4] Test clicking login redirects to Keycloak
- [ ] T268 [US4] Test successful login shows admin buttons
- [ ] T269 [US4] Test logout button logs user out
- [ ] T270 [US4] Test protected routes require authentication

**Checkpoint**: User Story 4 complete - Admin authentication working ✅

---

## Phase 7: User Story 5 - Admin Dashboard (Priority: P2)

**Goal**: Administrators can access a dashboard showing statistics and recent activity

**Independent Test**: Login as admin, navigate to /admin, verify dashboard shows statistics cards and recent activity

### T271 - T285: Frontend Admin Dashboard (TDD)

- [ ] T271 [P] [US5] Write AdminDashboard test in frontend/src/pages/AdminDashboard.test.tsx
- [ ] T272 [P] [US5] Create frontend/src/pages/AdminDashboard.tsx with Container layout
- [ ] T273 [US5] Add page title "Admin Dashboard"
- [ ] T274 [US5] Fetch statistics using useStatistics hook
- [ ] T275 [US5] Create statistics cards for total areas, total sq km, by type
- [ ] T276 [US5] Use React Bootstrap Card components with icons
- [ ] T277 [US5] Add FaMapMarkedAlt icon for total areas card
- [ ] T278 [US5] Add FaChartBar icon for total area card
- [ ] T279 [US5] Display breakdown by type in table with React Bootstrap Table
- [ ] T280 [US5] Add loading state with Bootstrap Spinner
- [ ] T281 [US5] Add error handling with Bootstrap Alert
- [ ] T282 [US5] Style dashboard with responsive grid (4 columns on desktop)
- [ ] T283 [US5] Add navigation link to protected areas list
- [ ] T284 [US5] Test dashboard displays correct statistics
- [ ] T285 [US5] Test responsive layout on mobile devices

### T286 - T290: E2E Tests for User Story 5

- [ ] T286 [P] [US5] Create frontend/e2e/admin-dashboard.spec.ts
- [ ] T287 [US5] Test admin can access /admin route
- [ ] T288 [US5] Test dashboard displays statistics cards
- [ ] T289 [US5] Test breakdown table shows all protection types
- [ ] T290 [US5] Test navigation to protected areas list works

**Checkpoint**: User Story 5 complete - Admin dashboard functional ✅

---

## Phase 8: User Story 6 - List Protected Areas (Admin) (Priority: P2)

**Goal**: Administrators can view a paginated, searchable, sortable list of all protected areas

**Independent Test**: Login as admin, navigate to /protected-areas, verify table shows areas with pagination, search, and sort

### T291 - T310: Frontend Protected Areas List (TDD)

- [ ] T291 [P] [US6] Write ProtectedAreasList test in frontend/src/pages/ProtectedAreasList.test.tsx
- [ ] T292 [P] [US6] Create frontend/src/pages/ProtectedAreasList.tsx with table layout
- [ ] T293 [US6] Add page title "Protected Areas Management"
- [ ] T294 [US6] Add "Add New" button linking to /protected-areas/new
- [ ] T295 [US6] Add search bar using SearchBar component from US2
- [ ] T296 [US6] Implement useState for page, search, sort state
- [ ] T297 [US6] Use useProtectedAreas hook with pagination parameters
- [ ] T298 [US6] Create React Bootstrap Table with columns: Name, Type, Status, Area, Actions
- [ ] T299 [US6] Add sort icons to column headers (clickable)
- [ ] T300 [US6] Add Edit button for each row (FaEdit icon)
- [ ] T301 [US6] Add Delete button for each row (FaTrash icon)
- [ ] T302 [US6] Implement delete confirmation dialog
- [ ] T303 [US6] Use useDeleteProtectedArea mutation for delete action
- [ ] T304 [US6] Add Bootstrap Pagination component below table
- [ ] T305 [US6] Implement page navigation (prev/next, numbered buttons)
- [ ] T306 [US6] Display protection status as Bootstrap Badge (color-coded)
- [ ] T307 [US6] Format area as number with 2 decimal places
- [ ] T308 [US6] Test table displays all areas correctly
- [ ] T309 [US6] Test pagination works (next/prev buttons)
- [ ] T310 [US6] Test search filters table results

### T311 - T320: Delete Functionality (TDD)

- [ ] T311 [P] [US6] Write useDeleteProtectedArea hook test in frontend/src/hooks/useProtectedAreas.test.ts
- [ ] T312 [US6] Implement useDeleteProtectedArea mutation hook
- [ ] T313 [US6] Cancel outgoing refetches on mutate
- [ ] T314 [US6] Snapshot previous areas for rollback on error
- [ ] T315 [US6] Invalidate queries on success to refresh list
- [ ] T316 [US6] Add delete() method to protectedAreasService
- [ ] T317 [US6] Implement DELETE /collections/protected-areas/items/:id backend endpoint
- [ ] T318 [US6] Add @Roles('admin') guard to delete endpoint
- [ ] T319 [US6] Test delete removes area from database
- [ ] T320 [US6] Test delete requires admin authentication

### T321 - T325: E2E Tests for User Story 6

- [ ] T321 [P] [US6] Create frontend/e2e/protected-areas-list.spec.ts
- [ ] T322 [US6] Test admin can access protected areas list
- [ ] T323 [US6] Test table displays areas with correct columns
- [ ] T324 [US6] Test pagination navigates through pages
- [ ] T325 [US6] Test delete button removes area after confirmation

**Checkpoint**: User Story 6 complete - Protected areas list with delete ✅

---

## Phase 9: User Story 7 - Create Protected Area (Admin) (Priority: P1)

**Goal**: Administrators can create new protected areas by drawing on the map and filling a form

**Independent Test**: Login as admin, navigate to /protected-areas/new, draw polygon on map, fill form, submit successfully

### T326 - T345: Backend Create API (TDD)

- [ ] T326 [P] [US7] Write create method test in backend/src/protected-areas/protected-areas.service.spec.ts
- [ ] T327 [P] [US7] Write create endpoint test in backend/src/protected-areas/protected-areas.controller.spec.ts
- [ ] T328 [P] [US7] Write E2E test for POST /collections/protected-areas/items in backend/test/protected-areas-create.e2e-spec.ts
- [ ] T329 [P] [US7] Create backend/src/protected-areas/dto/create-protected-area.dto.ts
- [ ] T330 [US7] Add validation decorators: @IsString(), @IsEnum(), @IsObject() for geometry
- [ ] T331 [US7] Define required fields: name, protectionType, geometry
- [ ] T332 [US7] Define optional fields: description, status, establishedDate, managingAuthority, legalReference
- [ ] T333 [US7] Implement create() method in protected-areas.service.ts
- [ ] T334 [US7] Calculate area using @turf/turf area() function
- [ ] T335 [US7] Convert GeoJSON to WKT using wellknown library
- [ ] T336 [US7] Insert into database using $executeRaw with ST_GeomFromText
- [ ] T337 [US7] Return created feature with OGC-compliant GeoJSON format
- [ ] T338 [US7] Add POST /collections/protected-areas/items endpoint to controller
- [ ] T339 [US7] Add @Roles('admin') guard to create endpoint
- [ ] T340 [US7] Add @CurrentUser() decorator to get creator user ID
- [ ] T341 [US7] Set created_by and updated_by to user ID
- [ ] T342 [US7] Test create validates required fields
- [ ] T343 [US7] Test create calculates area correctly
- [ ] T344 [US7] Test create requires admin authentication
- [ ] T345 [US7] Test create returns GeoJSON feature

### T346 - T365: Frontend Create Form & Map Drawing (TDD)

- [ ] T346 [P] [US7] Write ProtectedAreaForm test in frontend/src/pages/ProtectedAreaForm.test.tsx
- [ ] T347 [P] [US7] Create frontend/src/pages/ProtectedAreaForm.tsx with form and map
- [ ] T348 [US7] Add form title "Create Protected Area"
- [ ] T349 [US7] Use TanStack Form for form state management
- [ ] T350 [US7] Add Name field (required, max 255 chars)
- [ ] T351 [US7] Add Description field (optional, textarea)
- [ ] T352 [US7] Add Protection Type dropdown (required, all enum values)
- [ ] T353 [US7] Add Protection Status dropdown (default Active)
- [ ] T354 [US7] Add Established Date field (date picker)
- [ ] T355 [US7] Add Managing Authority field (optional)
- [ ] T356 [US7] Add Legal Reference field (optional)
- [ ] T357 [US7] Add Map component with enableDrawing={true}
- [ ] T358 [US7] Update Map component to support drawing tools
- [ ] T359 [US7] Add MapboxDraw controls (polygon, trash)
- [ ] T360 [US7] Capture drawn geometry in onDrawCreate callback
- [ ] T361 [US7] Store geometry in form state
- [ ] T362 [US7] Display validation errors with Bootstrap Form.Control.Feedback
- [ ] T363 [US7] Add Save and Cancel buttons
- [ ] T364 [US7] Implement form submission using useCreateProtectedArea mutation
- [ ] T365 [US7] Redirect to protected areas list on successful create

### T366 - T375: Frontend Create Integration (TDD)

- [ ] T366 [P] [US7] Write useCreateProtectedArea hook test in frontend/src/hooks/useProtectedAreas.test.ts
- [ ] T367 [US7] Implement useCreateProtectedArea mutation hook
- [ ] T368 [US7] Cancel queries and snapshot on mutate
- [ ] T369 [US7] Rollback on error
- [ ] T370 [US7] Invalidate protected-areas and statistics queries on success
- [ ] T371 [US7] Add create() method to protectedAreasService
- [ ] T372 [P] [US7] Create frontend/src/routes/protected-areas/new.tsx route
- [ ] T373 [US7] Add admin authentication check in beforeLoad
- [ ] T374 [US7] Test form validates required fields
- [ ] T375 [US7] Test geometry must be drawn before submit

### T376 - T380: E2E Tests for User Story 7

- [ ] T376 [P] [US7] Create frontend/e2e/create-protected-area.spec.ts
- [ ] T377 [US7] Test admin can access create form
- [ ] T378 [US7] Test drawing polygon on map captures geometry
- [ ] T379 [US7] Test filling form and submitting creates area
- [ ] T380 [US7] Test validation errors show for invalid inputs

**Checkpoint**: User Story 7 complete - Create protected area functionality ✅

---

## Phase 10: User Story 8 - Edit Protected Area (Admin) (Priority: P2)

**Goal**: Administrators can edit existing protected areas (name, description, other fields, and geometry)

**Independent Test**: Login as admin, navigate to protected areas list, click Edit on an area, modify fields, save successfully

### T381 - T400: Backend Update API (TDD)

- [ ] T381 [P] [US8] Write update method test in backend/src/protected-areas/protected-areas.service.spec.ts
- [ ] T382 [P] [US8] Write update endpoint test in backend/src/protected-areas/protected-areas.controller.spec.ts
- [ ] T383 [P] [US8] Write E2E test for PATCH /collections/protected-areas/items/:id in backend/test/protected-areas-update.e2e-spec.ts
- [ ] T384 [P] [US8] Create backend/src/protected-areas/dto/update-protected-area.dto.ts extending PartialType of create DTO
- [ ] T385 [US8] Implement update() method in protected-areas.service.ts
- [ ] T386 [US8] Check if area exists using findOne()
- [ ] T387 [US8] Recalculate area if geometry changed
- [ ] T388 [US8] Convert new geometry to WKT if provided
- [ ] T389 [US8] Build dynamic UPDATE query with only changed fields
- [ ] T390 [US8] Update updated_by and updated_at fields
- [ ] T391 [US8] Return updated feature with GeoJSON format
- [ ] T392 [US8] Add PATCH /collections/protected-areas/items/:id endpoint to controller
- [ ] T393 [US8] Add @Roles('admin') guard to update endpoint
- [ ] T394 [US8] Add @CurrentUser() decorator to get updater user ID
- [ ] T395 [US8] Test update modifies only provided fields
- [ ] T396 [US8] Test update recalculates area when geometry changes
- [ ] T397 [US8] Test update requires admin authentication
- [ ] T398 [US8] Test update returns 404 for non-existent ID
- [ ] T399 [US8] Test update validates enum values
- [ ] T400 [US8] Add getOgcFeature() method for fetching single feature

### T401 - T420: Frontend Edit Form (TDD)

- [ ] T401 [P] [US8] Write useProtectedArea hook test for single feature fetch
- [ ] T402 [US8] Implement protectedAreaQueryOptions factory
- [ ] T403 [US8] Implement useProtectedArea(id) hook
- [ ] T404 [US8] Add getOne() method to protectedAreasService
- [ ] T405 [P] [US8] Write useUpdateProtectedArea hook test in frontend/src/hooks/useProtectedAreas.test.ts
- [ ] T406 [US8] Implement useUpdateProtectedArea mutation hook
- [ ] T407 [US8] Implement optimistic updates in onMutate
- [ ] T408 [US8] Rollback on error
- [ ] T409 [US8] Invalidate relevant queries on success
- [ ] T410 [US8] Add update() method to protectedAreasService
- [ ] T411 [US8] Update ProtectedAreaForm to accept id prop for edit mode
- [ ] T412 [US8] Fetch existing area data using useProtectedArea(id)
- [ ] T413 [US8] Populate form fields with existing data
- [ ] T414 [US8] Load existing geometry on map
- [ ] T415 [US8] Allow editing geometry with MapboxDraw.changeMode('direct_select')
- [ ] T416 [US8] Capture geometry updates in onDrawUpdate callback
- [ ] T417 [US8] Use update mutation instead of create when id is provided
- [ ] T418 [P] [US8] Create frontend/src/routes/protected-areas/$id/edit.tsx route
- [ ] T419 [US8] Test edit form loads existing data
- [ ] T420 [US8] Test edit form can modify all fields

### T421 - T425: E2E Tests for User Story 8

- [ ] T421 [P] [US8] Create frontend/e2e/edit-protected-area.spec.ts
- [ ] T422 [US8] Test clicking Edit in list opens edit form
- [ ] T423 [US8] Test form pre-fills with existing data
- [ ] T424 [US8] Test modifying fields and saving updates area
- [ ] T425 [US8] Test editing geometry on map updates database

**Checkpoint**: User Story 8 complete - Edit protected area functionality ✅

---

## Phase 11: User Story 9 - View Single Protected Area Details (Priority: P3)

**Goal**: Users can click on a protected area to view full details in a dedicated page

**Independent Test**: On map or list, click a protected area, verify detail page shows all information including map with just that area

### T426 - T440: Frontend Detail Page (TDD)

- [ ] T426 [P] [US9] Write ProtectedAreaDetail test in frontend/src/pages/ProtectedAreaDetail.test.tsx
- [ ] T427 [P] [US9] Create frontend/src/pages/ProtectedAreaDetail.tsx with detail view
- [ ] T428 [US9] Fetch area using useProtectedArea(id) hook
- [ ] T429 [US9] Display area name as page title
- [ ] T430 [US9] Create detail cards using React Bootstrap Card
- [ ] T431 [US9] Display all properties in labeled fields (Name, Type, Status, Area, etc.)
- [ ] T432 [US9] Format dates with proper locale formatting
- [ ] T433 [US9] Format area with thousands separator and "sq km" suffix
- [ ] T434 [US9] Display protection status as colored Badge
- [ ] T435 [US9] Add Map component showing only this area
- [ ] T436 [US9] Zoom map to fit area bounds using MapLibre fitBounds()
- [ ] T437 [US9] Add "Edit" button for admins (check hasRole('admin'))
- [ ] T438 [US9] Add "Back to List" button
- [ ] T439 [P] [US9] Create frontend/src/routes/protected-areas/$id/index.tsx route
- [ ] T440 [US9] Mark route as @Public() for unauthenticated access

### T441 - T445: E2E Tests for User Story 9

- [ ] T441 [P] [US9] Create frontend/e2e/protected-area-detail.spec.ts
- [ ] T442 [US9] Test clicking area on map navigates to detail page
- [ ] T443 [US9] Test detail page displays all area information
- [ ] T444 [US9] Test map shows only selected area with proper zoom
- [ ] T445 [US9] Test Edit button appears for admin users

**Checkpoint**: User Story 9 complete - Detail page functional ✅

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

### T446 - T460: Documentation & Code Quality

- [ ] T446 [P] Create README.md with project overview and setup instructions
- [ ] T447 [P] Create backend/README.md with API documentation
- [ ] T448 [P] Create frontend/README.md with component documentation
- [ ] T449 [P] Document OGC API compliance in docs/OGC-API-FEATURES.md
- [ ] T450 [P] Create docs/DEPLOYMENT.md with deployment instructions
- [ ] T451 [P] Add JSDoc comments to all service methods
- [ ] T452 [P] Add TypeScript interface documentation
- [ ] T453 [P] Run ESLint and fix all linting issues
- [ ] T454 [P] Run Prettier and format all files
- [ ] T455 [P] Review and refactor duplicate code
- [ ] T456 [P] Optimize SQL queries with EXPLAIN ANALYZE
- [ ] T457 [P] Add database indexes for commonly queried fields
- [ ] T458 [P] Implement API rate limiting with @nestjs/throttler
- [ ] T459 [P] Add request logging middleware
- [ ] T460 [P] Add Sentry or error tracking integration

### T461 - T475: Performance & Optimization

- [ ] T461 [P] Implement frontend code splitting with React.lazy()
- [ ] T462 [P] Add service worker for offline map tiles (optional)
- [ ] T463 [P] Optimize map rendering with tile caching
- [ ] T464 [P] Add loading skeletons for all async data
- [ ] T465 [P] Implement infinite scroll for protected areas list
- [ ] T466 [P] Add database connection pooling configuration
- [ ] T467 [P] Implement Redis caching for statistics (optional)
- [ ] T468 [P] Add CDN configuration for static assets
- [ ] T469 [P] Optimize bundle size with tree shaking
- [ ] T470 [P] Add image optimization for any uploaded photos (future)
- [ ] T471 [P] Implement lazy loading for map layers
- [ ] T472 [P] Add compression middleware to backend
- [ ] T473 [P] Configure PostgreSQL query optimization
- [ ] T474 [P] Add monitoring dashboard with metrics
- [ ] T475 [P] Load test with 1000+ concurrent users

### T476 - T490: Security & Accessibility

- [ ] T476 [P] Audit all API endpoints for authorization
- [ ] T477 [P] Add CSRF protection middleware
- [ ] T478 [P] Implement SQL injection prevention review
- [ ] T479 [P] Add XSS protection headers
- [ ] T480 [P] Configure HTTPS in production
- [ ] T481 [P] Add security headers (helmet.js)
- [ ] T482 [P] Run WCAG accessibility audit with axe-core
- [ ] T483 [P] Add ARIA labels to all interactive elements
- [ ] T484 [P] Ensure keyboard navigation works everywhere
- [ ] T485 [P] Add focus indicators for all focusable elements
- [ ] T486 [P] Test color contrast ratios (WCAG AA)
- [ ] T487 [P] Add screen reader testing
- [ ] T488 [P] Implement skip navigation links
- [ ] T489 [P] Add alt text for all images/icons
- [ ] T490 [P] Test with accessibility tools (NVDA, JAWS)

### T491 - T500: Testing & CI/CD

- [ ] T491 [P] Increase backend unit test coverage to >80%
- [ ] T492 [P] Increase frontend unit test coverage to >80%
- [ ] T493 [P] Add integration tests for all API endpoints
- [ ] T494 [P] Complete E2E test suite for all user journeys
- [ ] T495 [P] Add performance tests with Lighthouse
- [ ] T496 [P] Configure GitHub Actions caching for faster builds
- [ ] T497 [P] Add staging environment deployment
- [ ] T498 [P] Configure production environment with environment variables
- [ ] T499 [P] Set up automated database backups
- [ ] T500 [P] Run final OGC API conformance validation

**Checkpoint**: Polish phase complete - Production ready ✅

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-11)**: All depend on Foundational phase completion
  - US1 (View Map): Can start after Foundational - No dependencies
  - US2 (Search): Depends on US1 completion (extends map view)
  - US3 (Statistics): Can start after Foundational - No dependencies
  - US4 (Auth): Can start after Foundational - No dependencies
  - US5 (Dashboard): Depends on US3 (uses statistics) and US4 (requires auth)
  - US6 (List): Depends on US4 (requires auth)
  - US7 (Create): Depends on US4 (requires auth)
  - US8 (Edit): Depends on US6 and US7 (uses list and form components)
  - US9 (Detail): Depends on US1 (uses map component)
- **Polish (Phase 12)**: Depends on desired user stories being complete

### MVP Scope (Recommended)

**Minimum Viable Product** should include:
1. Phase 1: Setup
2. Phase 2: Foundational
3. Phase 3: US1 - View Map
4. Phase 6: US4 - Auth
5. Phase 9: US7 - Create Area

This gives a working GIS application where admins can log in and add protected areas to a map.

### Full Product Scope

For complete functionality, implement all phases in order.

### Parallel Opportunities

**Within Setup Phase:**
- Tasks T002-T003 (backend/frontend init) can run parallel
- Tasks T004-T007 (Docker, env files) can run parallel
- Tasks T011-T020 (backend deps) can run parallel
- Tasks T021-T030 (frontend deps) can run parallel

**Within Foundational Phase:**
- Tasks T036-T050 (database) must complete first
- Tasks T051-T065 (auth) can start after T050
- Tasks T066-T080 (OGC) can run parallel with auth
- Tasks T081-T095 (bootstrap) depend on auth and OGC

**After Foundational:**
- US1, US3, US4 can start in parallel (independent)
- US2 must wait for US1
- US5 must wait for US3 and US4
- US6, US7 must wait for US4
- US8 must wait for US6 and US7
- US9 can start after US1

**Within Each User Story:**
- Tests marked [P] can run parallel
- Models/DTOs marked [P] can run parallel
- Frontend components marked [P] can run parallel

---

## Parallel Example: Setup Phase

```bash
# Terminal 1: Backend setup
cd backend
pnpm install
npx prisma init

# Terminal 2: Frontend setup (parallel)
cd frontend
pnpm install
pnpm run routes:generate

# Terminal 3: Infrastructure (parallel)
cd docker
docker-compose up -d
```

---

## Parallel Example: After Foundational

```bash
# Developer A: User Story 1 (View Map)
Tasks T101-T160

# Developer B: User Story 3 (Statistics) - parallel!
Tasks T206-T240

# Developer C: User Story 4 (Auth) - parallel!
Tasks T241-T270
```

---

## Implementation Strategy

### MVP First (Fastest Path to Working Product)

1. Complete Phase 1: Setup (Week 1, Days 1-2)
2. Complete Phase 2: Foundational (Week 1-2) ⚠️ CRITICAL
3. Complete Phase 3: US1 - View Map (Week 2)
4. Complete Phase 6: US4 - Auth (Week 2)
5. Complete Phase 9: US7 - Create Area (Week 3)
6. **STOP and VALIDATE**: Demo working GIS app with map viewing and area creation
7. Deploy MVP to staging

### Incremental Delivery (Recommended)

1. Setup + Foundational → Foundation ready (Week 1-2)
2. Add US1 (View Map) → Test independently → Demo (Week 2)
3. Add US4 (Auth) → Test independently → Demo (Week 2)
4. Add US7 (Create) → Test independently → Deploy MVP (Week 3)
5. Add US2 (Search) → Enhance map view → Demo (Week 3)
6. Add US3 (Statistics) → Dashboard data → Demo (Week 3-4)
7. Add US6 (List) → Admin management → Demo (Week 4)
8. Add US8 (Edit) → Complete CRUD → Demo (Week 4-5)
9. Add US9 (Detail) → User experience → Demo (Week 5)
10. Polish → Production ready (Week 6-8)

### Parallel Team Strategy

With 3 developers after Foundational phase completes:

- **Developer A**: US1 (View Map) → US2 (Search) → US9 (Detail)
- **Developer B**: US3 (Statistics) → US5 (Dashboard) → Polish
- **Developer C**: US4 (Auth) → US7 (Create) → US6 (List) → US8 (Edit)

Stories integrate at natural boundaries but remain independently testable.

---

## Notes

- **TDD MANDATORY**: All tasks must follow Red-Green-Refactor cycle
- **OGC Compliance**: All API endpoints must follow OGC API - Features standard
- **[P] tasks**: Different files, no dependencies - safe to parallelize
- **[Story] label**: Maps task to specific user story for traceability
- Each user story should be independently completable and testable
- **Verify tests FAIL before implementing** (Red phase of TDD)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Run GitHub Actions on every push to validate CI/CD
- All code must pass linting, formatting, and tests before merge
- Playwright E2E tests run in containerized environment in CI

---

## Summary

**Total Tasks**: 500
**Setup Phase**: 35 tasks (T001-T035)
**Foundational Phase**: 65 tasks (T036-T100) ⚠️ BLOCKS ALL STORIES
**User Story 1**: 60 tasks (T101-T160) - View Map
**User Story 2**: 45 tasks (T161-T205) - Search & Filter
**User Story 3**: 35 tasks (T206-T240) - Statistics
**User Story 4**: 30 tasks (T241-T270) - Authentication
**User Story 5**: 20 tasks (T271-T290) - Dashboard
**User Story 6**: 35 tasks (T291-T325) - List Areas
**User Story 7**: 55 tasks (T326-T380) - Create Area
**User Story 8**: 45 tasks (T381-T425) - Edit Area
**User Story 9**: 20 tasks (T426-T445) - Detail Page
**Polish Phase**: 55 tasks (T446-T500)

**Parallel Opportunities**: ~150 tasks can run in parallel with proper coordination
**Independent Test Criteria**: Every user story has clear, independent test validation
**MVP Scope**: 185 tasks (Setup + Foundational + US1 + US4 + US7)
**Suggested Timeline**: 9 weeks with TDD, OGC compliance, and full CI/CD

---

**Document Status**: Ready for Implementation
**Last Updated**: October 19, 2025
**Methodology**: Test-Driven Development (TDD) - Red, Green, Refactor
**API Standard**: OGC API - Features v1.0.1 Compliant
**CI/CD**: GitHub Actions with Docker + Playwright E2E
