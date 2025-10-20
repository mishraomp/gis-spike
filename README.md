# GIS Spike - Protected Lands Management System

A full-stack geospatial application for managing protected lands with authentication, authorization, and spatial analysis capabilities.

## Tech Stack

### Backend
- **Framework**: NestJS 11 (Node.js 24, TypeScript 5.9.3)
- **Database**: PostgreSQL 16 + PostGIS 3.5
- **Migrations**: Flyway 10 (Docker-only, production-grade versioned migrations)
- **ORM**: Prisma 6 (type-safe queries, schema introspection only)
- **Authentication**: Keycloak 26.0 (all user data stored in Keycloak)
- **Testing**: Jest 30, Supertest 7

### Frontend
- **Framework**: React 19 + Vite 7
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite 7 (rolldown-vite)

### Infrastructure
- **Containerization**: Docker Compose
- **Services**: PostgreSQL + PostGIS, Keycloak, Flyway
- **Schema**: `protected_lands` (app-specific, not public)

## Critical Architecture Decisions

1. **Flyway in Docker Only** - No Flyway CLI in npm scripts
2. **Migrations at Root** - `/migrations` folder (not in backend/)
3. **App-Specific Schema** - `protected_lands` schema (not `public`)
4. **User Data in Keycloak** - Application DB only stores Keycloak user IDs
5. **PostGIS in Public** - Spatial functions remain in `public` schema

See [migrations/README.md](migrations/README.md) for detailed migration guide.

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 24 LTS
- npm

### 1. Clone and Install

```bash
git clone <repo-url>
cd gis-spike

# Install backend dependencies
cd backend
npm install --legacy-peer-deps

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start Infrastructure

```bash
cd docker
docker-compose up -d
```

This will start:
- **PostgreSQL 16 + PostGIS 3.5** on port 5432
- **Keycloak 26.0** on port 8080
- **Flyway** (runs migrations automatically to `protected_lands` schema)

### 3. Verify Migrations

```bash
# Check Flyway logs
docker logs gis-spike-flyway

# Connect to database
docker exec -it gis-spike-postgres psql -U postgres -d protected_lands -c "SELECT * FROM protected_lands.flyway_schema_history;"
```

### 4. Sync Prisma Schema

```bash
cd backend
npm run db:pull
npm run db:generate
```

### 5. Seed Database

```bash
cd backend
npm run db:seed
```

**Note**: Only Keycloak user IDs are stored in the application database. User data (email, name, roles) is managed entirely in Keycloak.

### 6. Start Backend

```bash
cd backend
npm run start:dev
```

Backend runs on http://localhost:3000

### 7. Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on http://localhost:5173

## Database Migrations

This project uses **Flyway** for database migrations **running in Docker only**. See [migrations/README.md](migrations/README.md) for comprehensive guide.

### Key Points

- ✅ Migrations at project root: `/migrations/V*.sql`
- ✅ Flyway runs in Docker (no npm scripts)
- ✅ App-specific schema: `protected_lands`
- ✅ User data in Keycloak (not in app database)

### Common Commands

```bash
# Apply migrations (via Docker)
cd docker
docker-compose up flyway

# Sync Prisma schema from database
cd backend
npm run db:pull

# Generate Prisma Client
npm run db:generate

# Seed database
npm run db:seed

# Open Prisma Studio
npm run db:studio
```

### Creating a Migration

1. Create file: `/migrations/V2__description.sql`
2. Write SQL with schema qualifiers:
   ```sql
   SET search_path TO protected_lands, public;
   
   CREATE TABLE protected_lands.my_table (...);
   
   -- Use public. prefix for PostGIS functions
   SELECT public.ST_Area(geometry::public.geography) FROM protected_lands.my_table;
   ```
3. Apply: `cd docker && docker-compose up flyway`
4. Sync: `cd backend && npm run db:pull && npm run db:generate`

## Project Structure

```
gis-spike/
├── migrations/                      # Flyway SQL migrations (root level)
│   ├── V1__initial_schema.sql
│   └── README.md                    # Comprehensive migration guide
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma            # Prisma schema (synced via db:pull)
│   │   └── seed.ts                  # Database seeding
│   ├── src/
│   │   ├── auth/                    # Authentication module
│   │   ├── config/                  # Configuration
│   │   ├── database/                # Prisma service
│   │   └── main.ts
│   ├── test/                        # E2E tests
│   └── package.json                 # NO Flyway scripts
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── routes/
│   │   └── main.tsx
│   └── package.json
└── docker/
    ├── docker-compose.yml           # Flyway + PostgreSQL + Keycloak
    ├── postgres/
    │   └── init.sql                 # PostGIS setup
    └── keycloak/
        └── realm-export.json        # Keycloak realm config
```

## Development

### Running Tests

```bash
cd backend

# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### Linting

```bash
cd backend
npm run lint

cd frontend
npm run lint
```

### API Documentation

Once the backend is running, Swagger docs are available at:
http://localhost:3000/api/docs

## Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/protected_lands?schema=protected_lands
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=protected-lands
KEYCLOAK_CLIENT_ID=protected-lands-api
KEYCLOAK_CLIENT_SECRET=your-secret-here
JWT_SECRET=dev-secret-key
JWT_EXPIRES_IN=1h
```

**Note**: Schema parameter (`?schema=protected_lands`) is critical for Prisma to use the correct schema.

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=protected-lands
VITE_KEYCLOAK_CLIENT_ID=protected-lands-frontend
```

## Architecture Decisions

### Why Flyway in Docker Only?

- **Consistency**: Same migration process in dev, staging, and production
- **No CLI Dependencies**: Eliminates node-flywaydb and version conflicts
- **Automated**: Runs on container startup, no manual intervention
- **Stateless**: Flyway container exits after migrations complete

### Why Migrations at Root?

- **Shared Resource**: Migrations are infrastructure, not backend-specific
- **Version Control**: Single source of truth at project root
- **Multi-Service**: Easier to share schema across multiple backend services

### Why App-Specific Schema?

- **Isolation**: Application tables separated from PostGIS system tables
- **Security**: Granular access control per schema
- **Clarity**: Clear separation between app data and spatial infrastructure
- **Multi-Tenancy**: Foundation for future multi-tenant architecture

### Why User Data in Keycloak?

- **Single Source of Truth**: No data duplication or sync issues
- **SSO Ready**: Enterprise authentication without app database changes
- **GDPR Compliance**: User data management centralized in Keycloak
- **Performance**: Application DB only stores minimal user references

### Why Flyway + Prisma?

- **Flyway**: Production-grade migrations with full SQL control and team collaboration
- **Prisma**: Type-safe database client with excellent developer experience
- **Best of Both Worlds**: Flyway for migrations, Prisma for queries

### Why PostGIS?

- **Spatial Queries**: Efficient geometric operations (intersections, buffers, distances)
- **GIST Indexes**: 100x faster spatial queries (meets <200ms p95 requirement)
- **Industry Standard**: Widely adopted for GIS applications with extensive documentation

### Why Keycloak?

- **SSO Ready**: Enterprise-grade authentication
- **RBAC**: Role-based access control out of the box
- **Standards Compliant**: OpenID Connect, OAuth 2.0

## Performance Targets

- **API Response Time**: < 200ms (p95)
- **Spatial Queries**: GIST indexes for 100x performance
- **Auto-Calculation**: Triggers for area_sq_km from geometry

## License

MIT
