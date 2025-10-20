# gis-spike Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-10-19

## Active Technologies
- **Backend**: NestJS 11, Node.js 24 LTS, TypeScript 5.9.3
- **Database**: PostgreSQL 16 + PostGIS 3.5
- **Migrations**: Flyway 10 (Docker-only, production-grade versioned migrations)
- **ORM**: Prisma 6 (type-safe queries only, NOT for migrations)
- **Authentication**: Keycloak 26.0 (all user data stored in Keycloak)
- **Frontend**: React 19, Vite 7, TypeScript 5.9.3

## CRITICAL Architecture Rules

1. **Flyway Runs in Docker Only**
   - ❌ NO `node-flywaydb` or Flyway npm scripts
   - ✅ Flyway runs as Docker service on container startup
   - ✅ Check logs: `docker logs gis-spike-flyway`

2. **Migrations at Project Root**
   - ✅ Location: `/migrations/V*.sql` (root level)
   - ❌ NOT in `backend/db/migrations`
   - ✅ Shared across services, version-controlled at root

3. **App-Specific Schema**
   - ✅ Schema: `protected_lands` (NOT `public`)
   - ✅ Tables: `protected_lands.users`, `protected_lands.protected_areas`
   - ✅ PostGIS: `public.ST_GeomFromText()`, `public.ST_Area()`
   - ✅ Always use schema-qualified names in SQL

4. **User Data in Keycloak**
   - ✅ App DB: Only stores Keycloak user IDs (`users.id`)
   - ❌ NO email, password, name, roles in app database
   - ✅ Keycloak: Single source of truth for user data

5. **PostGIS in Public Schema**
   - ✅ PostGIS functions: `public.ST_*`
   - ✅ PostGIS types: `public.geography`, `public.geometry`
   - ✅ App tables: `protected_lands.*`

## Project Structure
```
/
  migrations/               # Flyway SQL migrations (ROOT level)
    V1__initial_schema.sql
    V2__add_feature.sql
    README.md               # Comprehensive migration guide
backend/
  prisma/
    schema.prisma          # Prisma schema (synced from DB via db:pull)
    seed.ts                # Database seeding (Keycloak user IDs only)
  src/
    auth/                  # Authentication module
    config/                # Configuration
    database/              # Prisma service
  package.json             # NO Flyway scripts
frontend/
  src/
    components/
    contexts/
    routes/
docker/
  docker-compose.yml       # PostgreSQL, Keycloak, Flyway services
```

## Migration Strategy

**IMPORTANT**: This project uses **Flyway for migrations** and **Prisma for queries**.

- **Flyway**: All schema changes go in `/migrations/V*__*.sql`
- **Prisma**: Used ONLY for type-safe queries and schema introspection
- **Workflow**:
  1. Create Flyway migration: `/migrations/V2__description.sql`
  2. Apply migration: `cd docker && docker-compose up flyway`
  3. Sync Prisma schema: `cd backend && npm run db:pull`
  4. Generate Prisma Client: `npm run db:generate`

## Commands

### Database Migrations (Flyway in Docker)
```bash
cd docker
docker-compose up flyway          # Apply pending migrations
docker logs gis-spike-flyway      # View migration logs

# Verify migrations
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "SELECT * FROM protected_lands.flyway_schema_history ORDER BY installed_rank;"
```

### Prisma Operations
```bash
cd backend
npm run db:pull         # Sync Prisma schema from database
npm run db:generate     # Generate Prisma Client
npm run db:seed         # Seed database (Keycloak user IDs + sample data)
npm run db:studio       # Open Prisma Studio
```

### Testing
```bash
npm test                # Run unit tests
npm run test:e2e        # Run E2E tests
npm run test:cov        # Generate coverage report
```

### Linting
```bash
npm run lint            # Lint and fix
```

## Code Style

### TypeScript
- Strict mode enabled
- Use explicit return types for functions
- Prefer interfaces over types for object shapes
- Use enums for fixed sets of values

### Database Migrations (Flyway SQL)
- **Location**: `/migrations/V<version>__<description>.sql` (root level)
- **Naming**: `V2__add_feature.sql` (double underscore!)
- **Versioning**: Sequential integers (V1, V2, V3...)
- **Schema Qualification**: ALWAYS use `protected_lands.` prefix for app tables
- **PostGIS Functions**: ALWAYS use `public.ST_*` prefix
- **Search Path**: `SET search_path TO protected_lands, public;` at top of migration
- **Idempotency**: Use `IF NOT EXISTS` where appropriate
- **Spatial Indexes**: Always use GIST for geometry columns
- **Documentation**: Add comments explaining complex SQL

### Example Migration

```sql
-- V2__add_verification.sql
-- Description: Add verification status to protected areas

SET search_path TO protected_lands, public;

-- Add column to app schema table
ALTER TABLE protected_lands.protected_areas 
  ADD COLUMN verification_status VARCHAR(50) DEFAULT 'PENDING';

-- Create index
CREATE INDEX IF NOT EXISTS idx_verification_status 
  ON protected_lands.protected_areas(verification_status);

-- Use PostGIS functions with public schema prefix
UPDATE protected_lands.protected_areas 
SET area_sq_km = public.ST_Area(geometry::public.geography) / 1000000
WHERE area_sq_km IS NULL;

-- Create trigger function in app schema
CREATE OR REPLACE FUNCTION protected_lands.update_verification()
RETURNS TRIGGER AS $$
BEGIN
  -- Use public schema for PostGIS types
  IF public.ST_Area(NEW.geometry::public.geography) > 1000000000 THEN
    NEW.verification_status := 'REQUIRES_REVIEW';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Prisma Schema
- **DO NOT** use `prisma migrate` - use Flyway instead
- **DO** use Prisma Client for type-safe queries
- **DO** run `db:pull` after applying Flyway migrations
- **DO** commit `schema.prisma` changes after sync
- **DO** specify schemas: `schemas = ["protected_lands", "public"]`
- **DO** add `@@schema("protected_lands")` to all app models

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  schemas  = ["protected_lands", "public"]
}

model User {
  id String @id  // Keycloak user UUID (no email, name, etc.)
  // ...
  @@schema("protected_lands")
}
```

### Seed Script
- **DO** use Keycloak user IDs (not email/password)
- **DO** use schema-qualified table names
- **DO** use `public.ST_*` for PostGIS functions

```typescript
// Reference Keycloak users
const adminId = 'keycloak-admin-uuid';

await prisma.$executeRaw`
  INSERT INTO protected_lands.protected_areas (geometry)
  VALUES (public.ST_GeomFromText('MULTIPOLYGON(...)', 4326))
`;
```

### NestJS
- One module per feature domain
- Use DTOs for request/response validation
- Use Guards for authentication/authorization
- Use Interceptors for logging and transformation
- Use Decorators for metadata
- **NO** user model with email/password (Keycloak handles this)

## Performance Requirements
- API response time: < 200ms (p95)
- Spatial queries: Use GIST indexes for 100x performance
- Auto-calculate fields: Use triggers (e.g., area_sq_km)

## Testing Strategy
- **TDD**: Write tests FIRST (Red-Green-Refactor)
- **Unit Tests**: Jest for backend services
- **E2E Tests**: Supertest for API endpoints
- **Integration Tests**: Test with real database

## Recent Changes
- 2025-10-19: Migrated to Flyway Docker-only (removed node-flywaydb)
- 2025-10-19: Moved migrations from backend/db/migrations to /migrations
- 2025-10-19: Implemented protected_lands schema (not public)
- 2025-10-19: User data now stored in Keycloak only (app DB has user IDs)
- 2025-10-19: PostGIS functions explicitly qualified with public schema

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
