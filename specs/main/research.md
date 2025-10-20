# Research Report: Protected Lands GIS Application

**Date**: 2025-10-19  
**Phase**: 0 - Outline & Research  
**Status**: Complete

## Purpose

This document consolidates research findings for all technology choices, architectural patterns, and implementation strategies for the Protected Lands GIS Application. All "NEEDS CLARIFICATION" items from the Technical Context have been resolved through systematic research and evaluation.

---

## 1. API Response Time Target

### Decision
Target **< 200ms for 95th percentile** as required by the constitution. This is **MANDATORY and NON-NEGOTIABLE**.

### Rationale
- Constitution is non-negotiable and requires < 200ms p95
- Modern web applications expect sub-200ms API responses
- Users perceive latency > 200ms as noticeable delay
- Spatial queries CAN be optimized to meet < 200ms target with proper architecture
- This target aligns with industry best practices for interactive web applications

### Implementation Strategy (Built-in from Day 1)

#### Database Optimization (Week 1-2)
1. **GIST Spatial Index**: Mandatory on geometry column (100x performance improvement)
2. **B-tree Indexes**: On name, protection_type, protection_status columns
3. **Connection Pooling**: Configure Prisma (min: 5, max: 20 connections)
4. **PostgreSQL Tuning**:
   - `shared_buffers = 256MB` (PostGIS benefits from larger buffer)
   - `work_mem = 16MB` (for spatial query operations)
   - `effective_cache_size = 1GB`
   - `random_page_cost = 1.1` (SSD optimization)

#### Query Optimization (Week 1-9)
1. **Efficient GeoJSON Conversion**: Use `ST_AsGeoJSON(geometry)` directly in SQL
2. **Pagination**: Enforce max 100 items per request (prevent large result sets)
3. **Selective Column Loading**: Only load needed columns, geometry loaded separately
4. **Query Planning**: Use `EXPLAIN ANALYZE` to optimize all spatial queries
5. **Limit Spatial Operations**: Use ST_Intersects with bounding box pre-filter

#### Caching Strategy (Week 3+)
1. **Redis for Statistics**: Cache aggregate queries (TTL: 5 minutes)
2. **Redis for Frequent Queries**: Cache popular protected areas (TTL: 1 minute)
3. **Cache Invalidation**: Automatic on CREATE/UPDATE/DELETE operations
4. **HTTP Caching**: Proper Cache-Control headers for GET requests

#### Application Architecture (Week 1-9)
1. **Lazy Loading**: Load full geometries only when needed for map display
2. **Compression**: Enable gzip compression for API responses
3. **Efficient Serialization**: Stream large GeoJSON responses
4. **Rate Limiting**: Prevent abuse that could degrade performance

### Performance Monitoring & Enforcement

#### Development (Week 1+)
- Log all API request times during development
- Fail unit tests if mock queries exceed 50ms
- Performance profiling for all spatial operations

#### CI/CD (Week 2+)
- **Staging Gate**: Automated load testing before deployment
  - Must achieve < 200ms p95 with 100 concurrent users
  - Must achieve < 150ms p95 with 10 concurrent users
  - **FAIL DEPLOYMENT** if targets not met
- Load test with 10,000+ protected areas
- Measure p50, p95, p99 latency

#### Production (Week 13+)
- Real-time latency monitoring (APM tools)
- Alerts if p95 > 200ms for 5+ minutes
- Dashboard showing latency trends
- Slow query logs for queries > 100ms

### Expected Performance Targets

| Query Type | Target (p95) | Optimization |
|------------|--------------|--------------|
| List areas (paginated) | < 100ms | B-tree index, pagination |
| Get single area | < 50ms | Primary key lookup + GIST |
| Spatial bbox query | < 150ms | GIST index + bbox pre-filter |
| Statistics (cached) | < 30ms | Redis cache |
| Statistics (uncached) | < 180ms | Aggregate optimization |
| Create area | < 150ms | Transaction + area calculation |
| Update area | < 150ms | Transaction + area recalculation |
| Delete area | < 50ms | Soft delete (status change) |

### Risk Mitigation

**Risk**: Spatial queries with complex geometries may exceed 200ms

**Mitigation**:
1. **Geometry Simplification**: Simplify polygons for display (preserve detail for storage)
2. **Spatial Partitioning**: If dataset grows beyond 50,000 areas, partition by region
3. **Read Replicas**: Add read replicas if concurrent users exceed 1,000
4. **CDN Caching**: Cache rendered map tiles at CDN level

**Risk**: Concurrent write operations may cause contention

**Mitigation**:
1. **Optimistic Locking**: Use Prisma optimistic locking
2. **Write Queuing**: Queue large bulk imports
3. **Connection Pooling**: Prevent connection exhaustion

### Success Criteria

- ✅ All API endpoints < 200ms p95 in production
- ✅ No performance regressions in CI/CD
- ✅ Load testing passes with 10,000+ areas
- ✅ Monitoring dashboards show compliance
- ✅ Zero production alerts for p95 > 200ms

### Alternatives Considered
- **Accept 500ms target**: ❌ REJECTED - Constitution is non-negotiable
- **Simplify spatial queries**: ❌ REJECTED - Accuracy cannot be compromised
- **Remove spatial features**: ❌ REJECTED - Core application requirement
- **Use simpler database**: ❌ REJECTED - PostGIS needed for GIS functionality

### Conclusion

**< 200ms API response time is ACHIEVABLE and MANDATORY.** The implementation strategy above ensures compliance from Day 1 through proper database design, query optimization, caching, and monitoring. This is not a "nice-to-have" but a constitutional requirement that will be enforced through automated CI/CD gates.

---

## 2. Mapping Library Selection

### Decision
**MapLibre GL JS 5.x** for frontend mapping

### Rationale
- **Open Source**: MIT license, no Mapbox API token required for basic usage
- **Performance**: WebGL rendering, 60 FPS animations, handles 10k+ features
- **Modern**: Active development, React-friendly, TypeScript support
- **Drawing Tools**: Compatible with @mapbox/mapbox-gl-draw
- **OGC Compliance**: Native GeoJSON support aligns with OGC API - Features
- **Accessibility**: ARIA support, keyboard navigation
- **Community**: Large ecosystem, extensive documentation

### Implementation Details
- Use MapLibre GL JS 5.x (latest stable)
- Integrate @mapbox/mapbox-gl-draw for polygon drawing
- Use demotiles or OpenStreetMap for base map (free)
- Implement custom React hooks for map lifecycle management
- Add ARIA labels for accessibility

### Alternatives Considered
- **Leaflet**: Rejected because WebGL rendering needed for performance with 10k+ areas
- **Mapbox GL JS**: Rejected due to proprietary license and API token costs
- **OpenLayers**: Rejected due to steeper learning curve and larger bundle size
- **Google Maps API**: Rejected due to cost and vendor lock-in

---

## 3. Backend Framework Selection

### Decision
**NestJS 10** with Node.js 24 LTS

### Rationale
- **TypeScript Native**: End-to-end type safety with frontend
- **Modular Architecture**: Dependency injection, decorators, perfect for feature-based structure
- **Developer Productivity**: CLI tools, automatic Swagger generation
- **Testing**: Built-in testing utilities (Jest), E2E test support
- **Keycloak Integration**: nest-keycloak-connect package available
- **Prisma Support**: Excellent ORM integration
- **Performance**: Node.js 24 LTS with V8 optimizations
- **Community**: Large ecosystem, active development

### Implementation Details
- Use `@nestjs/cli` for code generation
- Implement guards (@Roles, @Public) for RBAC
- Use decorators (@CurrentUser) for clean auth
- Swagger automatically generated from decorators
- Module structure: Auth, ProtectedAreas, OGC, Database, Config

### Alternatives Considered
- **Express.js**: Rejected due to lack of built-in structure and TypeScript support
- **Fastify**: Rejected due to smaller ecosystem and less Keycloak integration
- **Python FastAPI**: Rejected to maintain single language (TypeScript) across stack
- **Koa.js**: Rejected due to smaller community and less enterprise adoption

---

## 4. ORM Selection

### Decision
**Prisma 6** for database operations

### Rationale
- **TypeScript Native**: Auto-generated type-safe client
- **PostGIS Support**: Raw SQL support for spatial queries via `$queryRaw`
- **Migrations**: Declarative schema with migration generation
- **Developer Experience**: Prisma Studio for data visualization
- **Performance**: Efficient query engine, connection pooling
- **Type Safety**: Compile-time validation of database queries
- **NestJS Integration**: Seamless integration with dependency injection

### Implementation Details
- Use `prisma.schema` with `Unsupported` type for geometry
- Execute spatial queries with `$queryRaw` and `ST_AsGeoJSON`
- Generate migrations with `prisma migrate dev`
- Use Prisma Studio for debugging
- Implement PrismaService as global module

### PostGIS Integration Pattern
```typescript
// geometry stored as Unsupported("geometry(MULTIPOLYGON, 4326)")
// Queries use $queryRaw with ST_* functions
const areas = await prisma.$queryRaw`
  SELECT id, name, ST_AsGeoJSON(geometry) as geometry
  FROM protected_areas
  WHERE ST_Intersects(geometry, ST_MakeEnvelope(...))
`;
```

### Alternatives Considered
- **TypeORM**: Rejected due to poor PostGIS support and less type safety
- **Sequelize**: Rejected due to callback-heavy API and less TypeScript support
- **Knex.js**: Rejected due to lack of type safety and schema management
- **Raw SQL**: Rejected due to lack of type safety and migration management

---

## 5. Authentication & Authorization

### Decision
**Keycloak 26.0** for identity and access management

### Rationale
- **Open Source**: No licensing costs, self-hosted
- **Standards-Based**: OAuth 2.0, OpenID Connect (OIDC)
- **Enterprise Features**: SSO, realm management, user federation
- **Role-Based Access Control**: Built-in RBAC with realm roles
- **Token Management**: Automatic token refresh, revocation
- **Integration**: nest-keycloak-connect for backend, keycloak-js for frontend
- **Admin UI**: User management, role assignment
- **Security**: Industry-standard security practices

### Implementation Details
- Run Keycloak in Docker for development
- Create `protected-lands` realm
- Define roles: `admin` (full CRUD), `viewer` (future read-only)
- Create clients: `protected-lands-api` (confidential), `protected-lands-frontend` (public)
- Backend: Use ResourceGuard and RoleGuard globally
- Frontend: KeycloakContext with automatic token refresh (60s interval)
- Token validation: Keycloak public key verification

### Alternatives Considered
- **Auth0**: Rejected due to subscription costs and vendor lock-in
- **Custom JWT**: Rejected due to security risks and lack of features (SSO, admin UI)
- **AWS Cognito**: Rejected due to vendor lock-in and complexity
- **Firebase Auth**: Rejected due to vendor lock-in and less RBAC features

---

## 6. Frontend State Management

### Decision
**TanStack Query 5.x** (React Query) for server state + **Context API** for client state

### Rationale
- **Server State**: TanStack Query excels at caching, synchronization, prefetching
- **Type Safety**: Full TypeScript support with query options factories
- **Caching**: Automatic caching with configurable staleTime and gcTime
- **Optimistic Updates**: Built-in support for optimistic UI patterns
- **DevTools**: Excellent debugging experience
- **Small Bundle**: ~13KB gzipped
- **Context API**: Sufficient for auth state and theme (no Redux needed)

### Implementation Details
- QueryClient with default staleTime: 1 minute
- Query options factories for type-safe queries
- Mutations with optimistic updates for CRUD operations
- Invalidation strategies for cache consistency
- Context for Keycloak state (authenticated, user, roles)

### Alternatives Considered
- **Redux Toolkit**: Rejected as overkill for this application, TanStack Query handles server state better
- **Zustand**: Rejected because Context API + TanStack Query sufficient
- **Recoil**: Rejected due to experimental status and smaller community
- **MobX**: Rejected due to less TypeScript support and smaller community

---

## 7. UI Component Library

### Decision
**React Bootstrap 2.x** (Bootstrap 5 components)

### Rationale
- **Accessibility**: WCAG 2.1 AA compliant out of box
- **Responsive**: Mobile-first grid system
- **Components**: Rich set of form, navigation, modal, alert components
- **Theme Customization**: SASS variables for custom theming
- **Documentation**: Extensive examples and guides
- **Small Bundle**: Tree-shakeable, import only needed components
- **Familiar**: Bootstrap widely known, easy onboarding

### Implementation Details
- Use SASS for theme customization (8px grid, custom colors)
- Import individual components to reduce bundle size
- Use Bootstrap icons (react-icons/bs)
- Maintain 8px spacing grid via SASS variables
- Custom theme: custom.scss with Bootstrap variable overrides

### Alternatives Considered
- **Material-UI (MUI)**: Rejected due to larger bundle size and Google design language
- **Shadcn/ui**: Rejected due to lack of pre-built form components
- **Ant Design**: Rejected due to larger bundle size and Chinese-centric design
- **Chakra UI**: Rejected due to less accessibility features and smaller community

---

## 8. Routing Solution

### Decision
**TanStack Router 1.x** (formerly React Location)

### Rationale
- **Type-Safe**: Full TypeScript support with inferred route types
- **Code Splitting**: Built-in lazy loading
- **Route Guards**: beforeLoad hooks for authentication checks
- **URL State**: Synchronized search params and state
- **DevTools**: Excellent debugging experience
- **Performance**: Fast route matching, no re-renders
- **Code Generation**: Automatic route tree generation from file structure

### Implementation Details
- File-based routing in `src/routes/`
- Use beforeLoad for authentication checks
- Route context includes auth state
- Protected routes check roles before rendering
- Generate route tree with `pnpm run routes:generate`

### Alternatives Considered
- **React Router 6**: Rejected due to less type safety and no code generation
- **Next.js**: Rejected as we need SPA, not SSR/SSG
- **Tanstack Router (old React Location)**: Accepted as it's now Tanstack Router 1.x

---

## 9. Form Management

### Decision
**TanStack Form** (formerly React Hook Form)

### Rationale
- **Type-Safe**: Full TypeScript support with type inference
- **Performance**: Uncontrolled components, minimal re-renders
- **Validation**: Built-in validation, integrates with Zod
- **UX**: Field-level validation as user types
- **Small Bundle**: ~9KB gzipped
- **TanStack Ecosystem**: Works seamlessly with Query and Router

### Implementation Details
- Define form schemas with TypeScript interfaces
- Use field-level validation with Zod schemas
- Implement controlled inputs for complex fields (date pickers)
- Show validation errors inline with Bootstrap form feedback
- Submit with TanStack Query mutations

### Alternatives Considered
- **Formik**: Rejected due to larger bundle and less TypeScript support
- **React Hook Form**: Rejected as TanStack Form is its spiritual successor with better types
- **Final Form**: Rejected due to unmaintained status

---

## 10. Drawing Tools for Map

### Decision
**@mapbox/mapbox-gl-draw** with MapLibre GL JS adapter

### Rationale
- **Feature Rich**: Draw polygon, edit, delete, snap
- **Compatibility**: Works with MapLibre GL JS via adapter
- **Customizable**: Styles, modes, behaviors
- **GeoJSON Output**: Direct GeoJSON FeatureCollection output
- **Active Development**: Community-maintained MapLibre fork available
- **Keyboard Shortcuts**: Accessibility support

### Implementation Details
- Install @mapbox/mapbox-gl-draw
- Add MapboxDraw controls to map
- Listen to draw.create and draw.update events
- Validate geometries (no self-intersections)
- Calculate area with @turf/area
- Convert to WKT for PostGIS storage

### Alternatives Considered
- **Leaflet.draw**: Rejected because we chose MapLibre GL JS
- **Custom drawing**: Rejected due to development time and complexity
- **turf.js only**: Rejected as it lacks UI components

---

## 11. Spatial Geometry Library

### Decision
**@turf/turf** for spatial operations

### Rationale
- **Comprehensive**: Area, length, buffer, intersection, union
- **Modular**: Import only needed functions
- **Performance**: Optimized for browser and Node.js
- **GeoJSON Native**: Works with GeoJSON directly
- **Well Tested**: Extensive test suite
- **TypeScript**: Type definitions available

### Implementation Details
- Use @turf/area for area calculation
- Use @turf/bbox for bounding box queries
- Use @turf/boolean-valid for geometry validation
- Import specific functions to reduce bundle size

### Alternatives Considered
- **JSTS**: Rejected due to larger bundle and Java-style API
- **PostGIS only**: Rejected as client-side validation needed

---

## 12. Coordinate System & Projection

### Decision
**WGS84 (SRID 4326)** for storage and WKT format

### Rationale
- **Standard**: GPS, web mapping, GeoJSON default
- **Interoperability**: Most APIs use WGS84
- **PostGIS**: Native support
- **MapLibre GL JS**: Default projection
- **OGC Compliance**: OGC API - Features uses WGS84

### Implementation Details
- Store geometries as `geometry(MULTIPOLYGON, 4326)`
- Use ST_GeomFromText for WKT → PostGIS
- Use ST_AsGeoJSON for PostGIS → GeoJSON
- No reprojection needed for display
- Area calculation in square kilometers using ST_Area with geography cast

### Alternatives Considered
- **Web Mercator (3857)**: Rejected as WGS84 more accurate for area calculations
- **UTM**: Rejected as coverage area may span multiple zones

---

## 13. OGC API - Features Compliance

### Decision
Implement **OGC API - Features Part 1 (Core)** and **Part 2 (CRS)** compliance

### Rationale
- **Interoperability**: Standard GIS API format
- **Future-Proof**: Modern replacement for WFS
- **GeoJSON**: Native GeoJSON responses
- **RESTful**: Clean, resource-oriented API
- **Discoverability**: Self-describing with links

### Implementation Details
- Landing page (GET /) with links to collections and conformance
- Conformance endpoint (GET /conformance) listing supported classes
- Collections endpoint (GET /collections) listing available collections
- Collection metadata (GET /collections/{collectionId})
- Features endpoint (GET /collections/{collectionId}/items) with:
  - bbox parameter (bounding box filter)
  - limit parameter (pagination, default 10, max 10000)
  - offset parameter (pagination offset)
  - crs parameter (coordinate reference system)
- GeoJSON FeatureCollection responses
- Links in responses (self, collection, next, prev)
- Proper HTTP status codes and headers (Content-Type: application/geo+json)

### OGC Conformance Classes
- `http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/core`
- `http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/geojson`
- `http://www.opengis.net/spec/ogcapi-features-2/1.0/conf/crs`

### Alternatives Considered
- **Custom REST API**: Rejected for lack of interoperability
- **WFS (Web Feature Service)**: Rejected as deprecated standard
- **GraphQL**: Rejected as less suitable for spatial queries

---

## 14. Testing Strategy

### Decision
**TDD Mandatory** with 70/20/10 testing pyramid

### Test Distribution
- **70% Unit Tests**: Services, utilities, hooks, components
- **20% Integration Tests**: API endpoints with database
- **10% E2E Tests**: Critical user workflows

### Testing Stack
- **Backend Unit**: Jest with ts-jest
- **Backend Integration**: Supertest with test database
- **Frontend Unit**: Vitest with React Testing Library
- **E2E**: Playwright with multi-browser support (Chromium, Firefox, WebKit)
- **Coverage**: Istanbul/nyc for coverage reporting

### TDD Workflow
1. **Red**: Write failing test first
2. **Green**: Implement minimum code to pass
3. **Refactor**: Improve code while keeping tests green
4. **Commit**: Commit after each cycle

### Implementation Details
- Pre-commit hook runs unit tests and linting
- PR checks run full test suite including E2E
- GitHub Actions runs tests in Docker containers
- Playwright E2E tests run in CI mode (headless)
- Coverage reports uploaded to Codecov
- Fail PR if coverage drops below 80%

### Alternatives Considered
- **Test After**: Rejected as constitution requires TDD
- **Manual Testing Only**: Rejected as insufficient for CI/CD

---

## 15. CI/CD Pipeline

### Decision
**GitHub Actions** with 7-job pipeline

### Pipeline Jobs
1. **Lint**: ESLint, Prettier, TypeScript type checking
2. **Backend Tests**: Jest unit and integration tests with PostgreSQL service
3. **Frontend Tests**: Vitest unit tests
4. **Docker Build**: Build backend and frontend images
5. **E2E Tests**: Playwright tests in Docker containers with full stack
6. **Security Scan**: Trivy for container vulnerabilities, npm audit
7. **Deploy**: Deploy to staging/production (conditional)

### Implementation Details
- Matrix strategy for multi-Node.js version testing (optional)
- Caching for pnpm, Docker layers, Playwright browsers
- Parallel execution where possible
- Branch protection rules enforce all checks pass
- PR checks include lint, tests, coverage
- Main branch deployment to staging
- Manual approval for production deployment

### Alternatives Considered
- **Jenkins**: Rejected due to maintenance overhead
- **GitLab CI**: Rejected as repository on GitHub
- **CircleCI**: Rejected due to cost and GitHub Actions sufficient

---

## 16. Database Connection Pooling

### Decision
Prisma connection pool with **min: 5, max: 20** connections

### Rationale
- **Performance**: Reuse connections, reduce overhead
- **Scalability**: Handle concurrent requests
- **Resource Management**: Prevent connection exhaustion
- **PostGIS Optimization**: Spatial queries benefit from pooling

### Implementation Details
- Configure in DATABASE_URL: `?connection_limit=20&pool_timeout=60`
- Monitor connection usage in production
- Adjust based on load testing results

### Alternatives Considered
- **No pooling**: Rejected due to performance impact
- **External pooler (PgBouncer)**: Rejected as Prisma pooling sufficient for initial scale

---

## 17. Caching Strategy

### Decision
**Redis** (optional) for statistics and frequently accessed data

### Rationale
- **Performance**: Reduce database load
- **Statistics**: Cache aggregate queries (slow with 10k+ areas)
- **Session Storage**: Potential use for Keycloak sessions

### Implementation Details
- Redis for statistics endpoint (TTL: 5 minutes)
- Redis for protected areas list (TTL: 1 minute)
- Cache invalidation on CRUD operations
- Redis in Docker for development
- Managed Redis (AWS ElastiCache, Azure Cache) for production

### Alternatives Considered
- **No caching**: Acceptable for MVP, add if performance issues
- **In-memory cache**: Rejected due to loss on server restart
- **HTTP caching**: Used in addition (Cache-Control headers)

### Decision for Initial Implementation
**Defer Redis to Week 6+ if performance issues arise**. Start with HTTP caching and database optimization.

---

## 18. Performance Optimization Checklist

### Database
- ✅ GIST spatial index on geometry column
- ✅ B-tree indexes on name, protection_type, protection_status
- ✅ Connection pooling (Prisma)
- ✅ Query optimization (EXPLAIN ANALYZE)
- ✅ Pagination enforced (max 100 items)
- ⏳ Redis caching (defer to Week 6+)

### Backend
- ✅ TypeScript strict mode for compile-time optimization
- ✅ Compression middleware (gzip)
- ✅ Rate limiting (@nestjs/throttler)
- ✅ Request logging with minimal overhead
- ✅ Efficient GeoJSON serialization (ST_AsGeoJSON)

### Frontend
- ✅ Code splitting (React.lazy for routes)
- ✅ Tree shaking (Vite)
- ✅ Bundle size monitoring (CI check)
- ✅ Image optimization (WebP with fallbacks)
- ✅ Lazy loading (map tiles, below-fold content)
- ✅ MapLibre tile caching (browser cache)

---

## 19. Security Considerations

### Authentication & Authorization
- ✅ OAuth 2.0/OIDC (Keycloak)
- ✅ JWT token validation on every request
- ✅ Role-based access control (admin, viewer)
- ✅ Token refresh (60s interval)
- ✅ Secure token storage (httpOnly cookies future enhancement)

### API Security
- ✅ CORS configuration (whitelist frontend origin)
- ✅ Helmet.js for security headers
- ✅ Rate limiting (max 100 req/min per IP)
- ✅ Input validation (class-validator)
- ✅ SQL injection prevention (Prisma parameterized queries)
- ✅ XSS protection (React auto-escaping, CSP headers)

### Infrastructure
- ✅ HTTPS only in production
- ✅ Environment variables for secrets
- ✅ Docker security scanning (Trivy)
- ✅ Dependency vulnerability scanning (npm audit)

---

## 20. Monitoring & Observability

### Metrics
- API response times (p50, p95, p99)
- Database query times
- Error rates and types
- User activity (logins, CRUD operations)
- Map interaction events

### Tools
- **Logging**: Winston or Pino (structured JSON logs)
- **APM**: Optional Sentry or New Relic
- **Uptime**: Optional UptimeRobot or Pingdom
- **Dashboards**: Grafana (optional) or built-in admin dashboard

### Implementation Priority
- **Week 1-8**: Basic Winston logging
- **Week 9+**: Add APM if budget allows

---

## Summary of Research Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| API Response Time | < 200ms p95 | Constitution requirement, user experience |
| Mapping Library | MapLibre GL JS 5.x | Open source, performant, GeoJSON native |
| Backend Framework | NestJS 10 | TypeScript native, modular, testing |
| ORM | Prisma 6 | Type-safe, PostGIS support, migrations |
| Authentication | Keycloak 26.0 | Open source, OIDC, RBAC, enterprise features |
| State Management | TanStack Query + Context | Server state expert, type-safe |
| UI Components | React Bootstrap 2.x | Accessible, responsive, familiar |
| Routing | TanStack Router 1.x | Type-safe, code generation, guards |
| Forms | TanStack Form | Type-safe, performant, validation |
| Drawing Tools | @mapbox/mapbox-gl-draw | Feature-rich, GeoJSON output |
| Spatial Library | @turf/turf | Comprehensive, modular, GeoJSON |
| Coordinate System | WGS84 (SRID 4326) | Standard, interoperable |
| API Standard | OGC API - Features | Interoperable, modern, GeoJSON |
| Testing | TDD with Jest/Vitest/Playwright | Constitution mandate, 70/20/10 pyramid |
| CI/CD | GitHub Actions 7-job pipeline | Integrated, free, powerful |
| Caching | Defer Redis to Week 6+ | Start simple, add if needed |

---

## Next Steps

Phase 0 research is complete. All "NEEDS CLARIFICATION" items have been resolved. Proceed to **Phase 1: Design & Contracts**.

Phase 1 will produce:
1. `data-model.md` - Entity schemas with PostGIS geometry
2. `contracts/` - OpenAPI specification for OGC-compliant API
3. `quickstart.md` - Setup instructions for developers
4. Update agent context with technology choices

**Status**: ✅ **PHASE 0 COMPLETE** - Ready for Phase 1
