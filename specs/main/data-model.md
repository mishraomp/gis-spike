# Data Model: Protected Lands GIS Application

**Date**: 2025-10-19  
**Phase**: 1 - Design & Contracts  
**Status**: Complete

## Overview

This document defines the complete data model for the Protected Lands GIS Application, including entity schemas, relationships, validation rules, state transitions, and database implementation details for PostgreSQL 16 with PostGIS 3.5.

## CRITICAL Architecture Notes

⚠️ **This project uses critical architectural decisions that differ from standard patterns:**

1. **Schema Namespace**: All app tables in `protected_lands` schema (NOT `public`)
2. **User Data Location**: Keycloak stores ALL user data (email, password, name, roles). App DB stores ONLY user IDs.
3. **PostGIS Functions**: Explicitly qualified with `public.` prefix (e.g., `public.ST_GeomFromText()`)
4. **Migrations**: Flyway manages migrations at `/migrations/` (project root, Docker-only)
5. **Prisma Usage**: Queries only (NOT for migrations). Schema synced via `db:pull` after Flyway migrations.

---

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────┐
│              protected_lands.protected_areas                 │
├─────────────────────────────────────────────────────────────┤
│ id                    UUID PRIMARY KEY                       │
│ name                  VARCHAR(255) NOT NULL                  │
│ description           TEXT                                   │
│ protection_type       protection_type NOT NULL               │
│ protection_status     protection_status NOT NULL = 'ACTIVE'  │
│ geometry              public.geometry(MULTIPOLYGON, 4326)    │
│ area_sq_km            DECIMAL(10, 2)                         │
│ established_date      DATE                                   │
│ managing_authority    VARCHAR(255)                           │
│ legal_reference       VARCHAR(255)                           │
│ created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP    │
│ updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP    │
│ created_by            UUID REFERENCES users(id)              │
│ updated_by            UUID REFERENCES users(id)              │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ created_by / updated_by
                              │ (Keycloak user IDs)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   protected_lands.users                      │
│                  (Keycloak ID references ONLY)               │
├─────────────────────────────────────────────────────────────┤
│ id                    UUID PRIMARY KEY (Keycloak user ID)    │
│ created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP    │
│ updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP    │
│                                                              │
│ ❌ NO email, password_hash, full_name, role, is_active      │
│ ✅ All user data stored in Keycloak                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ user_id
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              protected_lands.activity_log                    │
├─────────────────────────────────────────────────────────────┤
│ id                    UUID PRIMARY KEY                       │
│ user_id               UUID REFERENCES users(id)              │
│ action                VARCHAR(50) NOT NULL                   │
│ resource_type         VARCHAR(50) NOT NULL                   │
│ resource_id           UUID                                   │
│ details               JSONB                                  │
│ created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  public.spatial_ref_sys                      │
│                   (PostGIS system table)                     │
├─────────────────────────────────────────────────────────────┤
│ srid                  INTEGER PRIMARY KEY                    │
│ auth_name             VARCHAR(256)                           │
│ auth_srid             INTEGER                                │
│ srtext                VARCHAR(2048)                          │
│ proj4text             VARCHAR(2048)                          │
└─────────────────────────────────────────────────────────────┘
```

**Schema Organization**:
- `protected_lands` schema: App-specific tables (users, protected_areas, activity_log)
- `public` schema: PostGIS extensions (ST_* functions, geometry types, spatial_ref_sys)

---

## 1. Protected Area Entity

### 1.1 Schema Definition

```prisma
// prisma/schema.prisma
// IMPORTANT: This schema is synced from database via `npm run db:pull`
// DO NOT use `prisma migrate` - migrations are managed by Flyway

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  schemas  = ["protected_lands", "public"]  // Multi-schema support
}

model ProtectedArea {
  id                String            @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name              String            @db.VarChar(255)
  description       String?           @db.Text
  protectionType    protection_type   @map("protection_type")  // Enum in protected_lands schema
  protectionStatus  protection_status @default(ACTIVE) @map("protection_status")
  
  // PostGIS geometry stored as Unsupported type
  // CRITICAL: PostGIS types live in public schema
  geometry          Unsupported("geometry(MultiPolygon,4326)")
  
  areaSqKm          Decimal?          @map("area_sq_km") @db.Decimal(10, 2)
  establishedDate   DateTime?         @map("established_date") @db.Date
  managingAuthority String?           @map("managing_authority") @db.VarChar(255)
  legalReference    String?           @map("legal_reference") @db.VarChar(255)
  
  createdAt         DateTime          @default(now()) @map("created_at") @db.Timestamp(6)
  updatedAt         DateTime          @default(now()) @map("updated_at") @db.Timestamp(6)
  
  createdBy         String?           @map("created_by") @db.Uuid
  updatedBy         String?           @map("updated_by") @db.Uuid
  
  // Relations to Keycloak user IDs (NOT full user objects)
  creator           User?             @relation("CreatedAreas", fields: [createdBy], references: [id], onDelete: SetNull)
  updater           User?             @relation("UpdatedAreas", fields: [updatedBy], references: [id], onDelete: SetNull)
  
  @@index([name])
  @@index([protectionType])
  @@index([protectionStatus])
  @@map("protected_areas")
  @@schema("protected_lands")  // Table in protected_lands schema
}

// Enum in protected_lands schema
enum protection_type {
  NATIONAL_PARK
  WILDLIFE_SANCTUARY
  MARINE_RESERVE
  NATURE_RESERVE
  CONSERVATION_AREA
  PROTECTED_LANDSCAPE
  HABITAT_SPECIES_MANAGEMENT
  
  @@map("protection_type")
  @@schema("protected_lands")
}

enum protection_status {
  ACTIVE
  PROPOSED
  DECOMMISSIONED
  
  @@map("protection_status")
  @@schema("protected_lands")
}
```

**Query Examples with Schema Qualification**:

```typescript
// Prisma queries (schema-qualified automatically)
const areas = await prisma.protectedArea.findMany({
  where: { protectionStatus: 'ACTIVE' }
});

// Raw SQL queries (must use schema qualification)
const result = await prisma.$queryRaw`
  SELECT 
    id, 
    name, 
    public.ST_AsGeoJSON(geometry) as geojson,
    public.ST_Area(geometry::public.geography) / 1000000 as area_sq_km
  FROM protected_lands.protected_areas
  WHERE public.ST_Intersects(
    geometry,
    public.ST_MakeEnvelope(-180, -90, 180, 90, 4326)
  )
`;

// Insert with PostGIS functions
await prisma.$executeRaw`
  INSERT INTO protected_lands.protected_areas (
    name, protection_type, protection_status, geometry, created_by
  ) VALUES (
    'New Park',
    'NATIONAL_PARK'::protected_lands.protection_type,
    'ACTIVE'::protected_lands.protection_status,
    public.ST_GeomFromText('MULTIPOLYGON(((...)))', 4326),
    ${userId}
  )
`;
```

### 1.2 Field Specifications

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL | Unique identifier, auto-generated |
| `name` | VARCHAR(255) | NOT NULL, INDEX | Name of protected area, required, searchable |
| `description` | TEXT | NULLABLE | Detailed description, optional |
| `protection_type` | ENUM | NOT NULL, INDEX | Type of protection (see enum below) |
| `protection_status` | ENUM | NOT NULL, DEFAULT 'ACTIVE', INDEX | Current status of protection |
| `geometry` | GEOMETRY(MULTIPOLYGON, 4326) | NOT NULL, GIST INDEX | Spatial boundary using WGS84 |
| `area_sq_km` | DECIMAL(10, 2) | NULLABLE, CALCULATED | Area in square kilometers, auto-calculated |
| `established_date` | DATE | NULLABLE | Date protection was established |
| `managing_authority` | VARCHAR(255) | NULLABLE | Organization responsible for area |
| `legal_reference` | VARCHAR(255) | NULLABLE | Legal document or reference number |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Record creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, AUTO-UPDATE | Record last update timestamp |
| `created_by` | UUID | NULLABLE, FK → users(id) | User who created record |
| `updated_by` | UUID | NULLABLE, FK → users(id) | User who last updated record |

### 1.3 Validation Rules

#### Name
- **Required**: Yes
- **Min Length**: 3 characters
- **Max Length**: 255 characters
- **Pattern**: Alphanumeric, spaces, hyphens, apostrophes allowed
- **Uniqueness**: Not enforced (multiple areas can have same name in different locations)

#### Description
- **Required**: No
- **Max Length**: 10,000 characters
- **Sanitization**: HTML stripped, only plain text

#### Protection Type
- **Required**: Yes
- **Values**: Must be one of enum values
- **Validation**: Validated by database enum constraint

#### Protection Status
- **Required**: Yes (defaults to ACTIVE)
- **Values**: ACTIVE, PROPOSED, DECOMMISSIONED
- **Validation**: Validated by database enum constraint

#### Geometry
- **Required**: Yes
- **Type**: MULTIPOLYGON only (no POINT or LINESTRING)
- **SRID**: Must be 4326 (WGS84)
- **Topology**: Must be valid (no self-intersections, no holes without shell)
- **Size**: At least 3 vertices per ring
- **Validation**: 
  - `ST_IsValid(geometry) = TRUE`
  - `ST_GeometryType(geometry) = 'ST_MultiPolygon'`
  - `ST_SRID(geometry) = 4326`

#### Area
- **Required**: No (auto-calculated)
- **Calculation**: `ST_Area(geometry::geography) / 1000000` (converts m² to km²)
- **Min Value**: > 0
- **Max Value**: 1,000,000 km² (sanity check)
- **Precision**: 2 decimal places

#### Established Date
- **Required**: No
- **Min Date**: 1800-01-01 (reasonable historical limit)
- **Max Date**: Current date + 10 years (for proposed areas)

### 1.4 State Transitions

```
                    ┌─────────────┐
                    │  PROPOSED   │
                    └──────┬──────┘
                           │
                           │ establish
                           ▼
                    ┌─────────────┐
         ┌─────────►│   ACTIVE    │◄─────────┐
         │          └──────┬──────┘          │
         │                 │                  │
         │ re-activate     │ decommission     │ re-activate
         │                 ▼                  │
         │          ┌─────────────┐          │
         └──────────┤DECOMMISSIONED├──────────┘
                    └─────────────┘
```

**Allowed Transitions**:
- PROPOSED → ACTIVE (when area is officially established)
- ACTIVE → DECOMMISSIONED (when protection is removed)
- DECOMMISSIONED → ACTIVE (if protection is reinstated)
- PROPOSED → DECOMMISSIONED (if proposal is rejected)

**Business Rules**:
- Cannot delete ACTIVE areas directly (must decommission first)
- PROPOSED areas can be deleted without decommissioning
- State changes must be logged in activity_log

---

## 2. User Entity

### 2.1 Schema Definition

```prisma
// CRITICAL: User data is stored in Keycloak, NOT in app database
// App database only stores Keycloak user IDs for foreign key references

model User {
  id            String          @id @db.Uuid  // Keycloak user UUID
  
  // Timestamps for tracking when Keycloak user was first/last referenced
  createdAt     DateTime        @default(now()) @map("created_at") @db.Timestamp(6)
  updatedAt     DateTime        @default(now()) @map("updated_at") @db.Timestamp(6)
  
  // Relations (references to protected areas this user created/updated)
  createdAreas  ProtectedArea[] @relation("CreatedAreas")
  updatedAreas  ProtectedArea[] @relation("UpdatedAreas")
  activityLogs  ActivityLog[]
  
  @@map("users")
  @@schema("protected_lands")
}

// ❌ NO email, password_hash, full_name, role, is_active fields
// ✅ All user data managed by Keycloak:
//    - Authentication (login, password, MFA)
//    - Authorization (roles, permissions)
//    - Profile (email, name, attributes)
//    - Session management (tokens, refresh)
```

### 2.2 Field Specifications

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Keycloak user UUID (synchronized from JWT) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | First reference in app database |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last reference update |

### 2.3 User Data Location

**Keycloak (Single Source of Truth)**:
- ✅ Email (`sub` claim in JWT)
- ✅ Password (managed by Keycloak)
- ✅ Full Name (`name` claim)
- ✅ Roles (`realm_access.roles` in JWT)
- ✅ Active Status (Keycloak user enabled/disabled)
- ✅ Profile Attributes (custom claims)

**App Database (Reference Only)**:
- ✅ User ID (UUID) for foreign keys
- ✅ Timestamps (tracking first/last app usage)
- ❌ NO duplicate user data

### 2.4 Authentication Flow

```typescript
// 1. User logs in via Keycloak
// 2. Keycloak returns JWT with user claims
// 3. Backend extracts user ID from JWT
// 4. Create user reference in app DB if not exists

// Example: Extract user from JWT
@Controller('auth')
export class AuthController {
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('protected-areas')
  async createArea(
    @CurrentUser() user: { id: string; email: string; roles: string[] },
    @Body() dto: CreateProtectedAreaDto
  ) {
    // Ensure user exists in DB (upsert pattern)
    await this.prisma.user.upsert({
      where: { id: user.id },
      create: { id: user.id },
      update: {},
    });
    
    // Create protected area with Keycloak user ID
    return this.prisma.protectedArea.create({
      data: {
        ...dto,
        createdBy: user.id,
        updatedBy: user.id,
      },
    });
  }
}
```

### 2.5 Validation Rules

#### User ID (Keycloak UUID)
- **Required**: Yes
- **Format**: Valid UUID v4
- **Source**: Extracted from JWT `sub` claim
- **Uniqueness**: Primary key (enforced by Keycloak)

#### Email (from Keycloak JWT)
- **Required**: Yes (validated by Keycloak)
- **Format**: Valid email (enforced by Keycloak)
- **Uniqueness**: Enforced by Keycloak
- **Storage**: NOT stored in app DB (accessed from JWT)

#### Roles (from Keycloak JWT)
- **Required**: Yes (defaults to empty array if not present)
- **Values**: `ADMIN`, `VIEWER` (configured in Keycloak realm)
- **Storage**: NOT stored in app DB (accessed from JWT `realm_access.roles`)

#### Password
- **Management**: Keycloak only (NOT stored in app DB)
- **Complexity**: Configured in Keycloak password policy
- **Hashing**: Managed by Keycloak (bcrypt/pbkdf2)

---

## 3. Activity Log Entity

### 3.1 Schema Definition

```prisma
model ActivityLog {
  id           String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId       String?  @map("user_id") @db.Uuid
  action       String   @db.VarChar(50)
  resourceType String   @map("resource_type") @db.VarChar(50)
  resourceId   String?  @map("resource_id") @db.Uuid
  details      Json?    @db.JsonB
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamp(6)
  
  user         User?    @relation(fields: [userId], references: [id], onDelete: SetNull)
  
  @@index([userId])
  @@index([createdAt])
  @@map("activity_log")
  @@schema("protected_lands")
}
```

### 3.2 Field Specifications

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `user_id` | UUID | NULLABLE, FK → users(id), INDEX | User who performed action |
| `action` | VARCHAR(50) | NOT NULL | Action performed (CREATE, UPDATE, DELETE, LOGIN) |
| `resource_type` | VARCHAR(50) | NOT NULL | Type of resource (PROTECTED_AREA, USER) |
| `resource_id` | UUID | NULLABLE | ID of affected resource |
| `details` | JSONB | NULLABLE | Additional context (what changed) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW(), INDEX | When action occurred |

### 3.3 Usage

**Logged Actions**:
- CREATE: New protected area created
- UPDATE: Protected area modified (log changes in details)
- DELETE: Protected area deleted (soft delete)
- LOGIN: User logged in
- LOGOUT: User logged out
- CHANGE_STATUS: Protection status changed

**Details Field Structure** (example):
```json
{
  "changes": {
    "name": {
      "old": "Old Name",
      "new": "New Name"
    },
    "protection_status": {
      "old": "ACTIVE",
      "new": "DECOMMISSIONED"
    }
  },
  "ip_address": "192.168.1.1",
  "user_agent": "Mozilla/5.0..."
}
```

---

## 4. Database Indexes

### 4.1 Spatial Index (CRITICAL)

```sql
-- GIST index for spatial queries (MUST HAVE for performance)
-- CRITICAL: Index is in protected_lands schema, geometry type is from public schema
CREATE INDEX idx_protected_areas_geometry 
  ON protected_lands.protected_areas 
  USING GIST(geometry);
```

**Purpose**: Accelerate spatial queries (bbox, intersection, distance)  
**Performance**: Reduces query time from O(n) to O(log n)  
**Estimated Impact**: 100x faster for 10,000+ areas  
**Schema Note**: Index created in `protected_lands` schema, but uses `public.geometry` type

### 4.2 B-Tree Indexes

```sql
-- Frequently queried columns (all in protected_lands schema)
CREATE INDEX idx_protected_areas_name 
  ON protected_lands.protected_areas(name);
  
CREATE INDEX idx_protected_areas_type 
  ON protected_lands.protected_areas(protection_type);
  
CREATE INDEX idx_protected_areas_status 
  ON protected_lands.protected_areas(protection_status);

-- Activity log queries
CREATE INDEX idx_activity_log_user 
  ON protected_lands.activity_log(user_id);
  
CREATE INDEX idx_activity_log_created 
  ON protected_lands.activity_log(created_at);
```

### 4.3 Composite Indexes (Future Optimization)

```sql
-- For complex filtering queries
CREATE INDEX idx_protected_areas_type_status 
  ON protected_lands.protected_areas(protection_type, protection_status);

-- For audit queries
CREATE INDEX idx_activity_log_resource 
  ON protected_lands.activity_log(resource_type, resource_id);
```

---

## 5. Database Constraints

### 5.1 Foreign Key Constraints

```sql
-- Schema-qualified foreign key constraints
ALTER TABLE protected_lands.protected_areas
  ADD CONSTRAINT fk_created_by 
  FOREIGN KEY (created_by) REFERENCES protected_lands.users(id) ON DELETE SET NULL;

ALTER TABLE protected_lands.protected_areas
  ADD CONSTRAINT fk_updated_by 
  FOREIGN KEY (updated_by) REFERENCES protected_lands.users(id) ON DELETE SET NULL;

ALTER TABLE protected_lands.activity_log
  ADD CONSTRAINT fk_user_id 
  FOREIGN KEY (user_id) REFERENCES protected_lands.users(id) ON DELETE SET NULL;
```

### 5.2 Check Constraints

```sql
-- Ensure area is positive
ALTER TABLE protected_lands.protected_areas
  ADD CONSTRAINT chk_area_positive 
  CHECK (area_sq_km > 0);

-- Ensure geometry is valid (using public schema PostGIS function)
ALTER TABLE protected_lands.protected_areas
  ADD CONSTRAINT chk_geometry_valid 
  CHECK (public.ST_IsValid(geometry));

-- Ensure correct SRID (using public schema PostGIS function)
ALTER TABLE protected_lands.protected_areas
  ADD CONSTRAINT chk_geometry_srid 
  CHECK (public.ST_SRID(geometry) = 4326);
```

**Note**: Check constraints use `public.ST_*` functions because PostGIS functions live in the public schema.

---

## 6. Triggers & Functions

### 6.1 Auto-Calculate Area

```sql
-- Function and trigger in protected_lands schema
-- CRITICAL: Uses public.ST_Area() for PostGIS function
CREATE OR REPLACE FUNCTION protected_lands.update_area()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate area in square kilometers
  -- CRITICAL: Cast to public.geography type, use public.ST_Area()
  NEW.area_sq_km := public.ST_Area(NEW.geometry::public.geography) / 1000000;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_area
  BEFORE INSERT OR UPDATE OF geometry ON protected_lands.protected_areas
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_area();
```

### 6.2 Auto-Update Timestamp

```sql
-- Reusable function in protected_lands schema
CREATE OR REPLACE FUNCTION protected_lands.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for multiple tables
CREATE TRIGGER trg_update_updated_at
  BEFORE UPDATE ON protected_lands.protected_areas
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_updated_at();

CREATE TRIGGER trg_update_user_updated_at
  BEFORE UPDATE ON protected_lands.users
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_updated_at();
```

**Schema Notes**:
- Functions created in `protected_lands` schema (app-specific logic)
- PostGIS functions explicitly qualified with `public.` prefix
- PostGIS types explicitly qualified (e.g., `public.geography`)

---

## 7. Seed Data

### 7.1 Sample Users (Keycloak References Only)

```typescript
// prisma/seed.ts
// CRITICAL: Does NOT create users with email/password
// CRITICAL: Only references Keycloak user IDs

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create user references for Keycloak users
  // These IDs should match actual Keycloak user UUIDs
  const adminId = 'admin-keycloak-user-id';  // Replace with real Keycloak UUID
  const viewerId = 'viewer-keycloak-user-id'; // Replace with real Keycloak UUID

  await prisma.user.upsert({
    where: { id: adminId },
    create: { id: adminId },
    update: {},
  });

  await prisma.user.upsert({
    where: { id: viewerId },
    create: { id: viewerId },
    update: {},
  });

  console.log('Created user references');

  // Create sample protected areas (using raw SQL for PostGIS)
  // CRITICAL: Use schema-qualified table names and public.ST_* functions
  await prisma.$executeRaw`
    INSERT INTO protected_lands.protected_areas (
      name, 
      description, 
      protection_type, 
      protection_status, 
      geometry, 
      established_date, 
      managing_authority, 
      created_by, 
      updated_by
    ) VALUES (
      'Yellowstone National Park',
      'First national park in the world, known for geysers and wildlife',
      'NATIONAL_PARK'::protected_lands.protection_type,
      'ACTIVE'::protected_lands.protection_status,
      public.ST_GeomFromText('MULTIPOLYGON(((-111.1 44.1, -109.9 44.1, -109.9 45.1, -111.1 45.1, -111.1 44.1)))', 4326),
      '1872-03-01'::DATE,
      'National Park Service',
      ${adminId}::UUID,
      ${adminId}::UUID
    )
  `;

  await prisma.$executeRaw`
    INSERT INTO protected_lands.protected_areas (
      name, 
      description, 
      protection_type, 
      protection_status, 
      geometry, 
      established_date, 
      managing_authority, 
      created_by, 
      updated_by
    ) VALUES (
      'Yosemite National Park',
      'Famous for granite cliffs, waterfalls, and giant sequoia groves',
      'NATIONAL_PARK'::protected_lands.protection_type,
      'ACTIVE'::protected_lands.protection_status,
      public.ST_GeomFromText('MULTIPOLYGON(((-119.9 37.5, -119.2 37.5, -119.2 38.2, -119.9 38.2, -119.9 37.5)))', 4326),
      '1890-10-01'::DATE,
      'National Park Service',
      ${adminId}::UUID,
      ${adminId}::UUID
    )
  `;

  console.log('Created sample protected areas');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

**Key Differences from Standard Seed**:
- ❌ NO bcrypt hashing (no passwords in app DB)
- ❌ NO email field (stored in Keycloak)
- ✅ User IDs are Keycloak UUIDs (must match actual Keycloak users)
- ✅ Schema-qualified SQL: `protected_lands.protected_areas`
- ✅ PostGIS functions with `public.` prefix
- ✅ Enum casting: `'NATIONAL_PARK'::protected_lands.protection_type`

---

## 8. Migration Strategy

### 8.1 Flyway Docker-Only Approach

**CRITICAL**: This project uses Flyway (Docker-only) for migrations, NOT Prisma Migrate.

```bash
# Migration location: /migrations/ (project root)
# Naming: V<version>__<description>.sql (double underscore)
# Example: V1__initial_schema.sql, V2__add_verification.sql

# Apply migrations (automatically on docker-compose up)
cd docker
docker-compose up flyway

# Check migration status
docker exec gis-spike-postgres psql -U postgres -d protected_lands \
  -c "SELECT * FROM protected_lands.flyway_schema_history ORDER BY installed_rank;"

# View logs
docker logs gis-spike-flyway
```

### 8.2 PostGIS Extension Setup

```sql
-- Run before first migration (in V1__initial_schema.sql)
CREATE EXTENSION IF NOT EXISTS postgis SCHEMA public;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" SCHEMA public;

-- Set search path for convenience
SET search_path TO protected_lands, public;
```

### 8.3 Migration Workflow

1. **Create Migration**: Write SQL in `/migrations/V<n>__<description>.sql`
   ```sql
   -- V2__add_verification.sql
   SET search_path TO protected_lands, public;
   
   ALTER TABLE protected_lands.protected_areas 
     ADD COLUMN verification_status VARCHAR(50) DEFAULT 'PENDING';
   
   CREATE INDEX idx_verification 
     ON protected_lands.protected_areas(verification_status);
   ```

2. **Apply Migration**: Run Flyway in Docker
   ```bash
   cd docker
   docker-compose up flyway
   ```

3. **Sync Prisma Schema**: After Flyway applies migration
   ```bash
   cd backend
   npm run db:pull        # Introspect database → update schema.prisma
   npm run db:generate    # Generate Prisma Client with new types
   ```

4. **Test Migration**: Verify schema changes
   ```bash
   npm run db:studio      # Open Prisma Studio to inspect
   ```

5. **Commit Migration**: Add to version control
   ```bash
   git add migrations/V2__add_verification.sql
   git add backend/prisma/schema.prisma
   git commit -m "feat: add verification status to protected areas"
   ```

### 8.4 Schema Qualification Rules

**In Migration Files**:
```sql
-- Always set search path at top
SET search_path TO protected_lands, public;

-- App tables: explicit schema prefix
CREATE TABLE protected_lands.protected_areas (...);
ALTER TABLE protected_lands.protected_areas ADD COLUMN ...;

-- PostGIS functions: explicit public prefix
SELECT public.ST_Area(geometry::public.geography) FROM ...;
UPDATE protected_lands.protected_areas 
  SET area = public.ST_Area(geometry::public.geography);

-- Enum casting: explicit schema prefix
INSERT INTO protected_lands.protected_areas (protection_type) 
  VALUES ('NATIONAL_PARK'::protected_lands.protection_type);
```

### 8.5 DO NOT Use Prisma Migrate

❌ **DO NOT RUN**:
```bash
npx prisma migrate dev    # NOT USED - use Flyway instead
npx prisma migrate deploy # NOT USED - use Flyway instead
```

✅ **DO USE**:
```bash
npm run db:pull      # Sync Prisma schema from database
npm run db:generate  # Generate Prisma Client
npm run db:seed      # Seed database
npm run db:studio    # View database in UI
```

**Reason**: Flyway provides:
- Production-grade versioned migrations
- Rollback capabilities
- Team collaboration (no local state)
- CI/CD integration
- Database-first workflow

---

## 9. Data Model Summary

### Entities
- **ProtectedArea**: Core entity storing spatial data and metadata in `protected_lands` schema
- **User**: Keycloak user ID references only (NO user data in app DB)
- **ActivityLog**: Audit trail in `protected_lands` schema

### Key Features
- **Multi-Schema Design**: App tables in `protected_lands`, PostGIS in `public`
- **Flyway Migrations**: Docker-only, production-grade versioned migrations at `/migrations/`
- **Keycloak Integration**: Single source of truth for user authentication and data
- **PostGIS Integration**: MULTIPOLYGON geometry with GIST indexing, explicit schema qualification
- **Type Safety**: Prisma enums for protection types and statuses
- **Audit Trail**: created_by/updated_by (Keycloak UUIDs), timestamps, activity log
- **Performance**: Spatial indexes, B-tree indexes, auto-calculated fields via triggers
- **Security**: Foreign key constraints with ON DELETE SET NULL

### Schema Organization
```
protected_lands (app schema)
├── users (Keycloak ID references)
├── protected_areas (spatial data + metadata)
├── activity_log (audit trail)
├── protection_type (enum)
├── protection_status (enum)
├── update_area() (trigger function)
└── update_updated_at() (trigger function)

public (PostGIS schema)
├── ST_* functions (geometry operations)
├── geometry types (MultiPolygon, Point, etc.)
├── geography types (geographic calculations)
└── spatial_ref_sys (coordinate systems)
```

### Critical Rules
1. **Migrations**: Use Flyway at `/migrations/`, NOT `prisma migrate`
2. **User Data**: Keycloak stores ALL user data, app DB stores ONLY IDs
3. **Schema Qualification**: Always use `protected_lands.` for app tables, `public.ST_*` for PostGIS
4. **Prisma Workflow**: `db:pull` → `db:generate` after Flyway migrations
5. **Raw SQL**: Use schema-qualified names in `$executeRaw` and `$queryRaw`

### Compliance
- ✅ Constitution: Type-safe, validated, performant, multi-schema
- ✅ OGC API - Features: GeoJSON-compatible geometry with proper schema qualification
- ✅ TDD: Testable with in-memory database for unit tests
- ✅ Security: Keycloak-first authentication, no password storage in app DB

---

## Next Steps

Phase 1 data model is complete with CRITICAL architectural decisions implemented. Proceed to:
1. ✅ Update API contracts (OpenAPI spec) to reflect Keycloak authentication
2. ✅ Update `quickstart.md` with Flyway Docker workflow
3. ✅ Implement authentication infrastructure (AuthModule, Guards)

**Status**: ✅ **DATA MODEL COMPLETE** - Ready for authentication implementation
