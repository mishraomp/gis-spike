# Database Migrations with Flyway

This project uses **Flyway** for database migrations running in Docker, with **Prisma** for type-safe queries.

## Critical Architecture Decisions

### 1. Flyway Runs in Docker Only
- ✅ Flyway runs as a Docker service
- ❌ No `node-flywaydb` or Flyway CLI in package.json
- ✅ Migrations applied automatically on `docker-compose up`

### 2. Migrations at Project Root
- **Location**: `/migrations` (project root)
- **NOT** in `backend/db/migrations`
- Shared across all services, version-controlled at root level

### 3. App-Specific Schema
- **Schema**: `protected_lands` (NOT `public`)
- **Isolation**: Application tables separated from PostGIS system tables
- **Security**: Better access control and multi-tenancy support

### 4. User Data in Keycloak
- **Application DB**: Only stores Keycloak user IDs (`users.id`)
- **Keycloak**: Stores all user data (email, name, password, roles)
- **No duplication**: Single source of truth for user information

### 5. PostGIS in Public Schema
- **PostGIS functions**: `public.ST_GeomFromText()`, `public.ST_Area()`
- **PostGIS types**: `public.geography`, `public.geometry`
- **Application tables**: `protected_lands.protected_areas`

## Project Structure

```
gis-spike/
├── migrations/                      # Flyway SQL migrations (root level)
│   ├── V1__initial_schema.sql
│   └── V2__add_feature.sql
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma            # Synced from DB via db:pull
│   │   └── seed.ts                  # Database seeding
│   └── package.json                 # NO Flyway scripts
└── docker/
    └── docker-compose.yml           # Flyway service configuration
```

## Database Schema Organization

```sql
-- Application schema (our tables)
protected_lands
├── users                    -- Keycloak user ID references only
├── protected_areas          -- GIS data with geometry
├── activity_log             -- Audit trail
├── flyway_schema_history    -- Flyway tracking
└── (functions, triggers)    -- Application logic

-- PostGIS schema (spatial functions)
public
├── spatial_ref_sys          -- Spatial reference systems
├── geography_columns        -- PostGIS metadata
├── geometry_columns         -- PostGIS metadata
└── ST_* functions           -- Spatial functions (ST_GeomFromText, ST_Area, etc.)
```

## Migration Workflow

### 1. Create a New Migration

Create SQL file at project root: `/migrations/V<version>__<description>.sql`

```sql
-- V2__add_status_tracking.sql
-- Description: Add status tracking to protected areas

SET search_path TO protected_lands, public;

-- Add new column
ALTER TABLE protected_lands.protected_areas 
  ADD COLUMN verification_status VARCHAR(50) DEFAULT 'PENDING';

-- Create index
CREATE INDEX idx_verification_status 
  ON protected_lands.protected_areas(verification_status);

-- Use PostGIS functions with public schema prefix
UPDATE protected_lands.protected_areas 
SET area_sq_km = public.ST_Area(geometry::public.geography) / 1000000
WHERE area_sq_km IS NULL;
```

**Naming Convention:**
- `V<version>__<description>.sql` (double underscore!)
- Version: Sequential integers (V1, V2, V3...)
- Description: Snake_case with single underscores

### 2. Apply Migrations

```bash
# Restart Docker services (Flyway runs automatically)
cd docker
docker-compose down
docker-compose up -d

# Check Flyway logs
docker logs gis-spike-flyway

# Verify migration status
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "SELECT * FROM protected_lands.flyway_schema_history ORDER BY installed_rank;"
```

### 3. Sync Prisma Schema

After Flyway applies migrations, sync Prisma:

```bash
cd backend

# Pull schema from database
npm run db:pull

# Generate Prisma Client with updated types
npm run db:generate
```

### 4. Seed Database

```bash
cd backend
npm run db:seed
```

## Working with Schemas

### In SQL Migrations

```sql
-- Always set search path at the beginning
SET search_path TO protected_lands, public;

-- Fully qualify application tables
CREATE TABLE protected_lands.my_table (...);

-- Fully qualify PostGIS functions
SELECT public.ST_Area(geometry::public.geography) FROM protected_lands.protected_areas;

-- Fully qualify enum types
ALTER TABLE protected_lands.my_table 
  ADD COLUMN status protected_lands.my_enum;
```

### In Prisma Schema

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  schemas  = ["protected_lands", "public"]  // Both schemas
}

model User {
  id String @id
  // ...
  @@schema("protected_lands")  // App schema
}

model spatial_ref_sys {
  srid Int @id
  // ...
  @@schema("public")  // PostGIS schema
}
```

### In Seed Script

```typescript
// Use fully qualified names in raw SQL
await prisma.$executeRaw`
  INSERT INTO protected_lands.protected_areas (geometry)
  VALUES (public.ST_GeomFromText('MULTIPOLYGON(...)', 4326))
`;
```

## User Management with Keycloak

### Application Database (protected_lands.users)

```sql
-- Only stores Keycloak user IDs
CREATE TABLE protected_lands.users (
    id TEXT NOT NULL PRIMARY KEY,  -- Keycloak user UUID
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### Keycloak (User Data)

- Email: `admin@example.com`
- Name: `Admin User`
- Roles: `ADMIN`, `VIEWER`
- Password: Hashed and stored in Keycloak
- Profile: Additional user attributes

### Integration Flow

```
1. User logs in → Keycloak validates credentials
2. Keycloak returns JWT with user ID and roles
3. Application extracts user ID from JWT
4. Application uses user ID for foreign keys in protected_areas, activity_log
5. To display user info: Fetch from Keycloak API (not database)
```

## Docker Configuration

### docker-compose.yml

```yaml
flyway:
  image: flyway/flyway:10-alpine
  command: migrate
  environment:
    - FLYWAY_URL=jdbc:postgresql://postgres:5432/protected_lands
    - FLYWAY_USER=postgres
    - FLYWAY_PASSWORD=postgres
    - FLYWAY_SCHEMAS=protected_lands         # Target schema
    - FLYWAY_DEFAULT_SCHEMA=protected_lands  # Default for tracking
  volumes:
    - ../migrations:/flyway/sql  # Root /migrations folder
  depends_on:
    postgres:
      condition: service_healthy
```

## Migration Best Practices

### 1. Schema-Qualified Names

```sql
-- ✅ Good: Fully qualified
CREATE TABLE protected_lands.my_table (...);
SELECT public.ST_Area(geom) FROM protected_lands.areas;

-- ❌ Bad: Unqualified (may fail)
CREATE TABLE my_table (...);
SELECT ST_Area(geom) FROM areas;
```

### 2. PostGIS Type Casts

```sql
-- ✅ Good: Explicit schema for PostGIS types
NEW.area_sq_km := public.ST_Area(NEW.geometry::public.geography) / 1000000;

-- ❌ Bad: Unqualified types
NEW.area_sq_km := ST_Area(NEW.geometry::geography) / 1000000;
```

### 3. Search Path

```sql
-- Set at beginning of migration
SET search_path TO protected_lands, public;

-- Now can use unqualified names for protected_lands tables
-- But still qualify PostGIS functions for clarity
CREATE TABLE my_table (...);  -- Creates in protected_lands
SELECT public.ST_Area(geom) FROM my_table;
```

### 4. Idempotency

```sql
-- Use IF NOT EXISTS for replayability
CREATE TABLE IF NOT EXISTS protected_lands.my_table (...);
CREATE INDEX IF NOT EXISTS idx_name ON protected_lands.my_table(name);

-- For Flyway migrations, this is optional since migrations run once
-- But useful for manual testing
```

### 5. Rollback Strategy

Flyway Community Edition doesn't support automatic rollback. For critical migrations:

```sql
-- V5__add_critical_feature.sql
-- V5.1__rollback_critical_feature.sql (if needed)

-- Document rollback steps in comments
-- ROLLBACK: DROP TABLE protected_lands.new_table;
```

## Troubleshooting

### Migration Failed

```bash
# Check Flyway logs
docker logs gis-spike-flyway

# Connect to database
docker exec -it gis-spike-postgres psql -U postgres -d protected_lands

# Check migration history
\c protected_lands
SET search_path TO protected_lands;
SELECT * FROM flyway_schema_history ORDER BY installed_rank;

# Check for failed migrations
SELECT * FROM flyway_schema_history WHERE success = false;
```

### Schema Not Found

```bash
# Verify schema exists
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "\dn"

# Create schema if needed (usually done by Flyway)
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "CREATE SCHEMA IF NOT EXISTS protected_lands;"
```

### PostGIS Functions Not Found

```bash
# Verify PostGIS extension
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "SELECT postgis_version();"

# List PostGIS functions
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "\df public.st_*"
```

### Reset Database (Development Only)

```bash
cd docker
docker-compose down -v  # WARNING: Deletes all data!
docker-compose up -d    # Flyway runs migrations automatically

cd ../backend
npm run db:pull
npm run db:generate
npm run db:seed
```

## CI/CD Integration

### GitHub Actions Example

```yaml
- name: Start Database
  run: |
    cd docker
    docker-compose up -d postgres
    
- name: Run Flyway Migrations
  run: |
    cd docker
    docker-compose up flyway
    
- name: Verify Migrations
  run: |
    docker exec gis-spike-postgres psql -U postgres -d protected_lands \
      -c "SELECT version FROM protected_lands.flyway_schema_history ORDER BY installed_rank DESC LIMIT 1;"
```

## Performance Considerations

### Spatial Indexes

```sql
-- GIST index for geometry (100x faster spatial queries)
CREATE INDEX idx_protected_areas_geometry 
  ON protected_lands.protected_areas 
  USING GIST(geometry);
```

### Triggers for Auto-Calculation

```sql
-- Auto-calculate area_sq_km on INSERT/UPDATE
CREATE OR REPLACE FUNCTION protected_lands.update_area()
RETURNS TRIGGER AS $$
BEGIN
  NEW.area_sq_km := public.ST_Area(NEW.geometry::public.geography) / 1000000;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_area
  BEFORE INSERT OR UPDATE OF geometry ON protected_lands.protected_areas
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_area();
```

## References

- [Flyway Documentation](https://flywaydb.org/documentation/)
- [Flyway SQL Migrations](https://flywaydb.org/documentation/concepts/migrations#sql-based-migrations)
- [PostGIS Documentation](https://postgis.net/documentation/)
- [Prisma Multi-Schema](https://www.prisma.io/docs/concepts/components/prisma-schema/data-sources#multi-schema-support)
- [PostgreSQL Schemas](https://www.postgresql.org/docs/current/ddl-schemas.html)
