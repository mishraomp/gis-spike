# Protected Lands GIS Application - Implementation Plan

**Version:** 1.0  
**Date:** October 19, 2025  
**Status:** Ready for Implementation

## Technology Stack Confirmed

### Backend
- **Database:** PostgreSQL 18 with PostGIS 3.5
- **API Framework:** NestJS (Node.js 24 LTS)
- **Authentication:** Keycloak 26.0
- **ORM:** Prisma 6
- **API Standard:** OGC API - Features (Part 1: Core, Part 2: CRS)

### Frontend
- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 7
- **Unit Testing:** Vitest
- **E2E Testing:** Playwright (latest)
- **Mapping:** MapLibre GL JS 5.x
- **UI Library:** TanStack (React Router, React Query, React Table, React Form)
- **Additional UI:** React Bootstrap 2.x

### Authentication & Authorization
- **Provider:** Keycloak 26.0
- **Protocol:** OAuth 2.0 / OpenID Connect
- **Role-Based Access Control:** Keycloak realm roles

### OGC API Standards Compliance
- **OGC API - Features - Part 1: Core** (v1.0.1)
  - RESTful access to spatial data
  - JSON and GeoJSON responses
  - OpenAPI 3.0 specification
  - Standard query parameters (bbox, limit, datetime)
- **OGC API - Features - Part 2: Coordinate Reference Systems**
  - Support for multiple CRS (EPSG:4326, EPSG:3857)
  - CRS negotiation via query parameters
- **Conformance Classes:**
  - Core
  - GeoJSON
  - OpenAPI 3.0
  - CRS by reference
  - HTML (human-readable responses)

---

## Phase 1: Environment Setup (Week 1)

### 1.1 Development Environment Setup

#### 1.1.1 Prerequisites Installation
```bash
# Install Node.js 24 LTS
# Install PostgreSQL 18 with PostGIS 3.5
# Install Docker & Docker Compose (for Keycloak)
# Install Git
# Install pnpm (recommended package manager)
npm install -g pnpm
```

#### 1.1.2 Repository Structure
```
gis-spike/
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── auth/           # Keycloak integration
│   │   ├── protected-areas/
│   │   ├── users/
│   │   ├── common/         # Guards, decorators, filters
│   │   └── database/       # TypeORM config
│   ├── test/
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
├── frontend/               # React + Vite
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── contexts/
│   │   └── utils/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── database/
│   ├── migrations/
│   └── seeds/
├── docker/
│   ├── docker-compose.yml
│   ├── keycloak/
│   └── postgres/
├── docs/
# Install Keycloak integration
pnpm install keycloak-connect
pnpm install nest-keycloak-connect

# Install spatial/geometry handling
pnpm install @turf/turf
pnpm install wellknown  # WKT parser
pnpm install geojson  # GeoJSON types

# Install OGC API compliance libraries
pnpm install @types/geojson
pnpm install proj4  # CRS transformations
pnpm install @types/proj4 -Dpm

# Install core dependencies
cd backend
pnpm install prisma @prisma/client
pnpm install @nestjs/config
pnpm install @nestjs/swagger
pnpm install class-validator class-transformer

# Install Keycloak integration
pnpm install keycloak-connect
pnpm install nest-keycloak-connect

# Install spatial/geometry handling
pnpm install @turf/turf
pnpm install wellknown  # WKT parser
pnpm install geojson  # GeoJSON types

# Install dev dependencies
pnpm install -D @types/node
pnpm install -D @types/geojson
pnpm install -D prisma

# Initialize Prisma
npx prisma init
```

#### 1.1.4 Initialize Frontend (React + Vite 7)
```bash
# Create Vite 7 React TypeScript project with React 19
pnpm create vite@latest frontend -- --template react-ts

cd frontend
pnpm install

# Upgrade to React 19
pnpm install react@^19 react-dom@^19

# Upgrade to Vite 7
pnpm install -D vite@^7

# Install TanStack libraries
pnpm install @tanstack/react-router
pnpm install @tanstack/react-query
pnpm install @tanstack/react-table
pnpm install @tanstack/react-form
pnpm install @tanstack/router-devtools
pnpm install @tanstack/query-devtools

# Install HTTP client
pnpm install axios

# Install MapLibre GL JS 5.x
pnpm install maplibre-gl@^5
pnpm install @types/maplibre-gl -D

# Install Keycloak JS adapter
pnpm install keycloak-js

# Install React Bootstrap
pnpm install react-bootstrap bootstrap
pnpm install react-icons

# Install Sass for custom Bootstrap themes (optional)
pnpm install -D sass

# Install map drawing tools
pnpm install @mapbox/mapbox-gl-draw
pnpm install @types/mapbox__mapbox-gl-draw -D

# Install dev dependencies
pnpm install -D vitest
pnpm install -D @testing-library/react
pnpm install -D @testing-library/jest-dom
pnpm install -D @testing-library/user-event
pnpm install -D @vitest/ui
pnpm install -D jsdom

# Install Playwright for E2E testing
pnpm create playwright@latest
```

#### 1.1.5 Docker Compose Setup
Create `docker/docker-compose.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgis/postgis:18-3.5
    container_name: gis-postgres
    environment:
      POSTGRES_DB: protected_lands
      POSTGRES_USER: gisadmin
      POSTGRES_PASSWORD: gispassword
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U gisadmin -d protected_lands"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - gis-network

  keycloak:
    image: quay.io/keycloak/keycloak:26.0
    container_name: gis-keycloak
    environment:
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin
      KC_DB: postgres
      KC_DB_URL: jdbc:postgresql://postgres:5432/keycloak
      KC_DB_USERNAME: gisadmin
      KC_DB_PASSWORD: gispassword
      KC_HOSTNAME: localhost
      KC_HTTP_ENABLED: true
      KC_HEALTH_ENABLED: true
      KC_METRICS_ENABLED: true
    ports:
      - "8080:8080"
    command: start-dev
    depends_on:
      postgres:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "exec 3<>/dev/tcp/localhost/8080 && echo -e 'GET /health/ready HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n' >&3 && cat <&3 | grep -q '200 OK'"]
      interval: 10s
      timeout: 5s
      retries: 30
    networks:
      - gis-network

volumes:
  postgres_data:

networks:
  gis-network:
    driver: bridge
```

#### 1.1.6 Initialize Database
Create `docker/postgres/init.sql`:
```sql
-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Keycloak database
CREATE DATABASE keycloak;

-- Verify PostGIS installation
SELECT PostGIS_version();
```

### 1.2 Keycloak Configuration

#### 1.2.1 Start Services
```bash
cd docker
docker-compose up -d
```

#### 1.2.2 Configure Keycloak Realm
1. Access Keycloak Admin Console: `http://localhost:8080`
2. Login with `admin/admin`
3. Create new realm: `protected-lands`
4. Create roles:
   - `admin` - Full access to all operations
   - `viewer` - Read-only access (future use)
5. Create client: `protected-lands-api`
   - Client Protocol: `openid-connect`
   - Access Type: `confidential`
   - Valid Redirect URIs: `http://localhost:3000/*`, `http://localhost:5173/*`
   - Web Origins: `http://localhost:3000`, `http://localhost:5173`
6. Create client: `protected-lands-frontend`
   - Client Protocol: `openid-connect`
   - Access Type: `public`
   - Valid Redirect URIs: `http://localhost:5173/*`
   - Web Origins: `http://localhost:5173`
7. Create test users:
   - Admin user with `admin` role
   - Viewer user with `viewer` role

#### 1.2.3 Environment Variables
Create `backend/.env`:
```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=gisadmin
DATABASE_PASSWORD=gispassword
DATABASE_NAME=protected_lands

# Server
PORT=3000
NODE_ENV=development

# Keycloak
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=protected-lands
KEYCLOAK_CLIENT_ID=protected-lands-api
KEYCLOAK_CLIENT_SECRET=<get-from-keycloak-client-credentials>

# CORS
CORS_ORIGIN=http://localhost:5173
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=protected-lands
VITE_KEYCLOAK_CLIENT_ID=protected-lands-frontend
```

---

## Phase 2: Database Schema & Migrations with Prisma (Week 1-2)

### 2.1 Prisma Configuration

#### 2.1.1 Prisma Schema
Create `backend/prisma/schema.prisma`:
```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [postgis(version: "3.5"), uuid_ossp(map: "uuid-ossp")]
}

enum ProtectionType {
  NATIONAL_PARK      @map("National Park")
  WILDLIFE_SANCTUARY @map("Wildlife Sanctuary")
  MARINE_RESERVE     @map("Marine Reserve")
  NATURE_RESERVE     @map("Nature Reserve")
  CONSERVATION_AREA  @map("Conservation Area")

  @@map("protection_type_enum")
}

enum ProtectionStatus {
  ACTIVE          @map("Active")
  PROPOSED        @map("Proposed")
  DECOMMISSIONED  @map("Decommissioned")

  @@map("protection_status_enum")
}

model ProtectedArea {
  id                String           @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
  name              String           @db.VarChar(255)
  description       String?          @db.Text
  protectionType    ProtectionType   @map("protection_type")
  protectionStatus  ProtectionStatus @default(ACTIVE) @map("protection_status")
  
  // PostGIS geometry stored as Unsupported type in Prisma
  // Will be handled as raw SQL queries for spatial operations
  geometry          Unsupported("geometry(MultiPolygon, 4326)")
  
  areaSqKm          Decimal?         @map("area_sq_km") @db.Decimal(10, 2)
  establishedDate   DateTime?        @map("established_date") @db.Date
  managingAuthority String?          @map("managing_authority") @db.VarChar(255)
  legalReference    String?          @map("legal_reference") @db.VarChar(255)
  
  createdAt         DateTime         @default(now()) @map("created_at") @db.Timestamp(6)
  updatedAt         DateTime         @updatedAt @map("updated_at") @db.Timestamp(6)
  createdBy         String?          @map("created_by") @db.Uuid
  updatedBy         String?          @map("updated_by") @db.Uuid

  @@index([name])
  @@index([protectionType])
  @@index([protectionStatus])
  @@index([geometry], type: Gist)
  @@map("protected_areas")
}
```

#### 2.1.2 Database Module
Create `backend/src/database/prisma.module.ts`:
```typescript
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Create `backend/src/database/prisma.service.ts`:
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Prisma connected to database');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Prisma disconnected from database');
  }

  // Enable shutdown hooks for proper cleanup
  async enableShutdownHooks(app: any) {
    process.on('beforeExit', async () => {
      await app.close();
    });
  }
}
```

### 2.2 Prisma Migrations

#### 2.2.1 Update .env file
```env
DATABASE_URL="postgresql://gisadmin:gispassword@localhost:5432/protected_lands?schema=public"
```

#### 2.2.2 Create Initial Migration
```bash
cd backend

# Create migration from schema
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate
```

#### 2.2.3 Custom Migration for Spatial Index
Create `backend/prisma/migrations/[timestamp]_add_spatial_index/migration.sql`:
```sql
-- This is handled by Prisma schema, but if you need custom spatial operations:
-- CREATE INDEX IF NOT EXISTS idx_protected_areas_geometry ON protected_areas USING GIST(geometry);
```

#### 2.2.4 Seed Data (Optional)
Create `backend/prisma/seed.ts`:
```typescript
import { PrismaClient, ProtectionType, ProtectionStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Example seed data
  await prisma.$executeRaw`
    INSERT INTO protected_areas (name, description, protection_type, protection_status, geometry, area_sq_km, established_date, managing_authority)
    VALUES (
      'Yellowstone National Park',
      'First national park in the world',
      'National Park',
      'Active',
      ST_GeomFromText('MULTIPOLYGON(((-110.5 44.2, -110.0 44.2, -110.0 45.0, -110.5 45.0, -110.5 44.2)))', 4326),
      8991.0,
      '1872-03-01',
      'National Park Service'
    )
  `;

  console.log('Seed data inserted');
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

Add to `backend/package.json`:
```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

#### 2.2.5 Useful Prisma Commands
```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations in production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset

# Generate Prisma Client after schema changes
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio

# Pull schema from existing database
npx prisma db pull
---

## Phase 2.5: OGC API Compliance Layer (Week 2)

### 2.5.1 OGC API Standards Overview

The **OGC API - Features** standard provides a modern, developer-friendly approach to accessing geospatial data. It replaces the older WFS (Web Feature Service) standard with RESTful APIs, JSON/GeoJSON responses, and OpenAPI documentation.

**Key Benefits:**
- ✅ RESTful architecture (industry standard)
- ✅ JSON/GeoJSON format (web-friendly)
- ✅ OpenAPI 3.0 documentation (self-describing)
- ✅ Widely adopted by ESRI, Mapbox, Geoserver, QGIS
- ✅ Interoperable with other OGC-compliant systems

### 2.5.2 OGC API Endpoints Structure

According to OGC API - Features specification, the following endpoints are required:

```
GET  /                                    # Landing page with links
GET  /conformance                         # Conformance declaration
GET  /api                                # OpenAPI 3.0 specification
GET  /collections                        # List of feature collections
GET  /collections/{collectionId}         # Collection metadata
GET  /collections/{collectionId}/items   # Features in collection
GET  /collections/{collectionId}/items/{featureId}  # Single feature
```

### 2.5.3 OGC API Core Module

Create `backend/src/ogc/ogc.controller.ts`:
```typescript
import { Controller, Get, Req } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('OGC API')
@Controller()
export class OgcController {
  @Get()
  @Public()
  @ApiOperation({ summary: 'OGC API Landing Page' })
  getLandingPage(@Req() request: Request) {
    const baseUrl = `${request.protocol}://${request.get('host')}`;
    
    return {
      title: 'Protected Lands GIS API',
      description: 'OGC API - Features compliant service for protected land areas',
      links: [
        {
          href: `${baseUrl}/`,
          rel: 'self',
          type: 'application/json',
          title: 'This document',
        },
        {
          href: `${baseUrl}/api`,
          rel: 'service-desc',
          type: 'application/vnd.oai.openapi+json;version=3.0',
          title: 'API definition',
        },
        {
          href: `${baseUrl}/api`,
          rel: 'service-doc',
          type: 'text/html',
          title: 'API documentation',
        },
        {
          href: `${baseUrl}/conformance`,
          rel: 'conformance',
          type: 'application/json',
          title: 'OGC API conformance classes',
        },
        {
          href: `${baseUrl}/collections`,
          rel: 'data',
          type: 'application/json',
          title: 'Feature collections',
        },
      ],
    };
  }

  @Get('conformance')
  @Public()
  @ApiOperation({ summary: 'OGC API Conformance Declaration' })
  getConformance() {
    return {
      conformsTo: [
        // OGC API - Features - Part 1: Core
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/core',
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/geojson',
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/oas30',
        
        // OGC API - Features - Part 2: CRS
        'http://www.opengis.net/spec/ogcapi-features-2/1.0/conf/crs',
        
        // HTML support
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/html',
      ],
    };
  }

  @Get('collections')
  @Public()
  @ApiOperation({ summary: 'List all feature collections' })
  getCollections(@Req() request: Request) {
    const baseUrl = `${request.protocol}://${request.get('host')}`;
    
    return {
      links: [
        {
          href: `${baseUrl}/collections`,
          rel: 'self',
          type: 'application/json',
          title: 'This document',
        },
      ],
      collections: [
        {
          id: 'protected-areas',
          title: 'Protected Land Areas',
          description: 'Spatial dataset of protected land areas including national parks, wildlife sanctuaries, and conservation areas',
          extent: {
            spatial: {
              bbox: [[-180, -90, 180, 90]],
              crs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
            },
            temporal: {
              interval: [[null, null]],
              trs: 'http://www.opengis.net/def/uom/ISO-8601/0/Gregorian',
            },
          },
          links: [
            {
              href: `${baseUrl}/collections/protected-areas`,
              rel: 'self',
              type: 'application/json',
              title: 'Collection metadata',
            },
            {
              href: `${baseUrl}/collections/protected-areas/items`,
              rel: 'items',
              type: 'application/geo+json',
              title: 'Features in GeoJSON',
            },
            {
              href: `${baseUrl}/collections/protected-areas/items?f=html`,
              rel: 'items',
              type: 'text/html',
              title: 'Features in HTML',
            },
          ],
          crs: [
            'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
            'http://www.opengis.net/def/crs/EPSG/0/4326',
            'http://www.opengis.net/def/crs/EPSG/0/3857',
          ],
          storageCrs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
          storageCrsCoordinateEpoch: null,
        },
      ],
    };
  }

  @Get('collections/protected-areas')
  @Public()
  @ApiOperation({ summary: 'Protected Areas collection metadata' })
  getCollectionMetadata(@Req() request: Request) {
    const baseUrl = `${request.protocol}://${request.get('host')}`;
    
    return {
      id: 'protected-areas',
      title: 'Protected Land Areas',
      description: 'Spatial dataset of protected land areas including national parks, wildlife sanctuaries, marine reserves, nature reserves, and conservation areas',
      extent: {
        spatial: {
          bbox: [[-180, -90, 180, 90]],
          crs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
        },
        temporal: {
          interval: [[null, null]],
          trs: 'http://www.opengis.net/def/uom/ISO-8601/0/Gregorian',
        },
      },
      links: [
        {
          href: `${baseUrl}/collections/protected-areas`,
          rel: 'self',
          type: 'application/json',
          title: 'This collection',
        },
        {
          href: `${baseUrl}/collections/protected-areas/items`,
          rel: 'items',
          type: 'application/geo+json',
          title: 'Items as GeoJSON',
        },
      ],
      crs: [
        'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
        'http://www.opengis.net/def/crs/EPSG/0/4326',
        'http://www.opengis.net/def/crs/EPSG/0/3857',
      ],
      storageCrs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
    };
  }
}
```

### 2.5.4 OGC Query Parameters DTO

Create `backend/src/ogc/dto/ogc-query.dto.ts`:
```typescript
import { IsOptional, IsString, IsInt, Min, Max, IsEnum } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export enum OutputFormat {
  JSON = 'json',
  GEOJSON = 'geojson',
  HTML = 'html',
}

export class OgcQueryDto {
  // Bounding box (minLon,minLat,maxLon,maxLat)
  @IsOptional()
  @IsString()
  bbox?: string;

  // Limit (max 10000 per OGC spec)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  limit?: number = 10;

  // Offset for pagination
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;

  // Datetime (ISO 8601)
  @IsOptional()
  @IsString()
  datetime?: string;

  // CRS (default: CRS84)
  @IsOptional()
  @IsString()
  crs?: string = 'http://www.opengis.net/def/crs/OGC/1.3/CRS84';

  // Output format
  @IsOptional()
  @IsEnum(OutputFormat)
  @Transform(({ value }) => value?.toLowerCase())
  f?: OutputFormat = OutputFormat.GEOJSON;

  // Property filter (simplified)
  @IsOptional()
  @IsString()
  properties?: string;
}
```

### 2.5.5 OGC-Compliant Protected Areas Controller

Update `backend/src/protected-areas/protected-areas.controller.ts`:
```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Req,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { ProtectedAreasService } from './protected-areas.service';
import { CreateProtectedAreaDto } from './dto/create-protected-area.dto';
import { UpdateProtectedAreaDto } from './dto/update-protected-area.dto';
import { OgcQueryDto } from '../ogc/dto/ogc-query.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('OGC API - Protected Areas Collection')
@Controller('collections/protected-areas')
export class ProtectedAreasController {
  constructor(private readonly protectedAreasService: ProtectedAreasService) {}

  // OGC API - Features compliant endpoints
  @Get('items')
  @Public()
  @ApiOperation({ summary: 'Get features (OGC API - Features compliant)' })
  async getItems(@Query() query: OgcQueryDto, @Req() request: Request, @Res() res: Response) {
    const baseUrl = `${request.protocol}://${request.get('host')}`;
    
    // Parse bbox if provided
    let bbox: number[] | undefined;
    if (query.bbox) {
      bbox = query.bbox.split(',').map(Number);
      if (bbox.length !== 4) {
        return res.status(HttpStatus.BAD_REQUEST).json({
          code: 'InvalidParameterValue',
          description: 'bbox must have 4 values: minLon,minLat,maxLon,maxLat',
        });
      }
    }

    // Get features from service
    const result = await this.protectedAreasService.getOgcFeatures({
      bbox,
      limit: query.limit,
      offset: query.offset,
      datetime: query.datetime,
      crs: query.crs,
    });

    // Build OGC-compliant response
    const response = {
      type: 'FeatureCollection',
      features: result.features,
      numberMatched: result.total,
      numberReturned: result.features.length,
      timeStamp: new Date().toISOString(),
      links: [
        {
          href: `${baseUrl}/collections/protected-areas/items?${new URLSearchParams(request.query as any).toString()}`,
          rel: 'self',
          type: 'application/geo+json',
          title: 'This document',
        },
        {
          href: `${baseUrl}/collections/protected-areas`,
          rel: 'collection',
          type: 'application/json',
          title: 'The collection',
        },
      ],
    };

    // Add next/prev links for pagination
    if (result.total > (query.offset || 0) + (query.limit || 10)) {
      const nextOffset = (query.offset || 0) + (query.limit || 10);
      const nextParams = new URLSearchParams(request.query as any);
      nextParams.set('offset', nextOffset.toString());
      response.links.push({
        href: `${baseUrl}/collections/protected-areas/items?${nextParams.toString()}`,
        rel: 'next',
        type: 'application/geo+json',
        title: 'Next page',
      });
    }

    if ((query.offset || 0) > 0) {
      const prevOffset = Math.max(0, (query.offset || 0) - (query.limit || 10));
      const prevParams = new URLSearchParams(request.query as any);
      prevParams.set('offset', prevOffset.toString());
      response.links.push({
        href: `${baseUrl}/collections/protected-areas/items?${prevParams.toString()}`,
        rel: 'prev',
        type: 'application/geo+json',
        title: 'Previous page',
      });
    }

    // Set proper content type
    res.setHeader('Content-Type', 'application/geo+json');
    return res.status(HttpStatus.OK).json(response);
  }

  @Get('items/:featureId')
  @Public()
  @ApiOperation({ summary: 'Get single feature by ID (OGC API compliant)' })
  async getItem(
    @Param('featureId') id: string,
    @Query('crs') crs: string,
    @Req() request: Request,
    @Res() res: Response,
  ) {
    const baseUrl = `${request.protocol}://${request.get('host')}`;
    const feature = await this.protectedAreasService.getOgcFeature(id, crs);

    const response = {
      ...feature,
      links: [
        {
          href: `${baseUrl}/collections/protected-areas/items/${id}`,
          rel: 'self',
          type: 'application/geo+json',
          title: 'This feature',
        },
        {
          href: `${baseUrl}/collections/protected-areas`,
          rel: 'collection',
          type: 'application/json',
          title: 'The collection',
        },
      ],
    };

    res.setHeader('Content-Type', 'application/geo+json');
    return res.status(HttpStatus.OK).json(response);
  }

  // Admin endpoints (non-OGC, for management)
  @Post('items')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new protected area (Admin only)' })
  create(@Body() createDto: CreateProtectedAreaDto, @CurrentUser() user: any) {
    return this.protectedAreasService.create(createDto, user.sub);
  }

  @Patch('items/:featureId')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a protected area (Admin only)' })
  update(
    @Param('featureId') id: string,
    @Body() updateDto: UpdateProtectedAreaDto,
    @CurrentUser() user: any,
  ) {
    return this.protectedAreasService.update(id, updateDto, user.sub);
  }

  @Delete('items/:featureId')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a protected area (Admin only)' })
  remove(@Param('featureId') id: string) {
    return this.protectedAreasService.remove(id);
  }

  // Statistics endpoint (extension)
  @Get('statistics')
  @Public()
  @ApiOperation({ summary: 'Get collection statistics' })
  getStatistics() {
    return this.protectedAreasService.getStatistics();
  }
}
```

### 2.5.6 Update Protected Areas Service for OGC Compliance

Add to `backend/src/protected-areas/protected-areas.service.ts`:
```typescript
// Add new methods to ProtectedAreasService class

async getOgcFeatures(params: {
  bbox?: number[];
  limit?: number;
  offset?: number;
  datetime?: string;
  crs?: string;
}): Promise<{ features: any[]; total: number }> {
  const { bbox, limit = 10, offset = 0, datetime, crs } = params;

  let whereClause = Prisma.sql`TRUE`;
  
  // Bounding box filter
  if (bbox && bbox.length === 4) {
    const [minLon, minLat, maxLon, maxLat] = bbox;
    whereClause = Prisma.sql`
      ST_Intersects(
        geometry,
        ST_MakeEnvelope(${minLon}, ${minLat}, ${maxLon}, ${maxLat}, 4326)
      )
    `;
  }

  // Datetime filter (if established_date is in range)
  if (datetime) {
    // Parse datetime (can be single date or interval)
    // For simplicity, treating as single date here
    const date = new Date(datetime);
    whereClause = Prisma.sql`${whereClause} AND established_date <= ${date}`;
  }

  // Get total count
  const countResult = await this.prisma.$queryRaw<[{ count: bigint }]>`
    SELECT COUNT(*) as count
    FROM protected_areas
    WHERE ${whereClause}
  `;
  const total = Number(countResult[0].count);

  // Get features
  const features = await this.prisma.$queryRaw<any[]>`
    SELECT 
      id,
      name,
      description,
      protection_type as "protectionType",
      protection_status as "protectionStatus",
      ST_AsGeoJSON(geometry)::json as geometry,
      area_sq_km as "areaSqKm",
      established_date as "establishedDate",
      managing_authority as "managingAuthority",
      legal_reference as "legalReference",
      created_at as "createdAt",
      updated_at as "updatedAt"
    FROM protected_areas
    WHERE ${whereClause}
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  // Transform to GeoJSON features
  const geoJsonFeatures = features.map((item) => ({
    type: 'Feature',
    id: item.id,
    geometry: item.geometry,
    properties: {
      name: item.name,
      description: item.description,
      protectionType: item.protectionType,
      protectionStatus: item.protectionStatus,
      areaSqKm: item.areaSqKm,
      establishedDate: item.establishedDate,
      managingAuthority: item.managingAuthority,
      legalReference: item.legalReference,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    },
  }));

  return {
    features: geoJsonFeatures,
    total,
  };
}

async getOgcFeature(id: string, crs?: string): Promise<any> {
  const result = await this.prisma.$queryRaw<any[]>`
    SELECT 
      id,
      name,
      description,
      protection_type as "protectionType",
      protection_status as "protectionStatus",
      ST_AsGeoJSON(geometry)::json as geometry,
      area_sq_km as "areaSqKm",
      established_date as "establishedDate",
      managing_authority as "managingAuthority",
      legal_reference as "legalReference",
      created_at as "createdAt",
      updated_at as "updatedAt"
    FROM protected_areas
    WHERE id = ${id}::uuid
  `;

  if (!result || result.length === 0) {
    throw new NotFoundException(`Feature with ID ${id} not found`);
  }

  const item = result[0];

  return {
    type: 'Feature',
    id: item.id,
    geometry: item.geometry,
    properties: {
      name: item.name,
      description: item.description,
      protectionType: item.protectionType,
      protectionStatus: item.protectionStatus,
      areaSqKm: item.areaSqKm,
      establishedDate: item.establishedDate,
      managingAuthority: item.managingAuthority,
      legalReference: item.legalReference,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    },
  };
}
```

### 2.5.7 OGC Module Registration

Create `backend/src/ogc/ogc.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { OgcController } from './ogc.controller';

@Module({
  controllers: [OgcController],
})
export class OgcModule {}
```

Update `backend/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './auth/auth.module';
import { OgcModule } from './ogc/ogc.module';
import { ProtectedAreasModule } from './protected-areas/protected-areas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    OgcModule,
    ProtectedAreasModule,
  ],
})
export class AppModule {}
```

### 2.5.8 OGC API Testing

Create `backend/test/ogc-api.e2e-spec.ts`:
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('OGC API Compliance (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('OGC API - Core', () => {
    it('/GET landing page should return links', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('title');
          expect(res.body).toHaveProperty('links');
          expect(Array.isArray(res.body.links)).toBe(true);
        });
    });

    it('/GET conformance should return conformance classes', () => {
      return request(app.getHttpServer())
        .get('/conformance')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('conformsTo');
          expect(Array.isArray(res.body.conformsTo)).toBe(true);
          expect(res.body.conformsTo).toContain(
            'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/core'
          );
        });
    });

    it('/GET collections should return collections list', () => {
      return request(app.getHttpServer())
        .get('/collections')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('collections');
          expect(Array.isArray(res.body.collections)).toBe(true);
        });
    });

    it('/GET collections/protected-areas should return collection metadata', () => {
      return request(app.getHttpServer())
        .get('/collections/protected-areas')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', 'protected-areas');
          expect(res.body).toHaveProperty('title');
          expect(res.body).toHaveProperty('extent');
        });
    });
  });

  describe('OGC API - Features', () => {
    it('/GET items should return GeoJSON FeatureCollection', () => {
      return request(app.getHttpServer())
        .get('/collections/protected-areas/items')
        .expect(200)
        .expect('Content-Type', /application\/geo\+json/)
        .expect((res) => {
          expect(res.body).toHaveProperty('type', 'FeatureCollection');
          expect(res.body).toHaveProperty('features');
          expect(res.body).toHaveProperty('numberMatched');
          expect(res.body).toHaveProperty('numberReturned');
          expect(Array.isArray(res.body.features)).toBe(true);
        });
    });

    it('/GET items with bbox should filter by bounding box', () => {
      return request(app.getHttpServer())
        .get('/collections/protected-areas/items?bbox=-180,-90,180,90')
        .expect(200)
        .expect((res) => {
          expect(res.body.type).toBe('FeatureCollection');
        });
  // Swagger / OpenAPI 3.0 (OGC API requirement)
  const config = new DocumentBuilder()
    .setTitle('Protected Lands GIS API')
    .setDescription('OGC API - Features compliant service for protected land areas')
    .setVersion('1.0.0')
    .setContact('GIS Team', 'https://example.com', 'gis@example.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Development')
    .addServer('https://api.example.com', 'Production')
    .addBearerAuth()
    .addTag('OGC API', 'OGC API - Features endpoints')
    .addTag('OGC API - Protected Areas Collection', 'Protected areas feature collection')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
    });
  });
});
```

---

## Phase 3: Keycloak Integration (Week 2)
```

---

## Phase 3: Keycloak Integration (Week 2)

### 3.1 Backend Keycloak Setup

#### 3.1.1 Auth Module
Create `backend/src/auth/auth.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { KeycloakConnectModule, ResourceGuard, RoleGuard } from 'nest-keycloak-connect';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    KeycloakConnectModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        authServerUrl: config.get('KEYCLOAK_URL'),
        realm: config.get('KEYCLOAK_REALM'),
        clientId: config.get('KEYCLOAK_CLIENT_ID'),
        secret: config.get('KEYCLOAK_CLIENT_SECRET'),
      }),
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ResourceGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
  ],
})
export class AuthModule {}
```

#### 3.1.2 Custom Decorators
Create `backend/src/common/decorators/roles.decorator.ts`:
```typescript
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

Create `backend/src/common/decorators/public.decorator.ts`:
```typescript
import { SetMetadata } from '@nestjs/common';

export const Public = () => SetMetadata('is-public', true);
```

Create `backend/src/common/decorators/current-user.decorator.ts`:
```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

### 3.2 Frontend Keycloak Setup

#### 3.2.1 Keycloak Context
Create `frontend/src/contexts/KeycloakContext.tsx`:
```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import Keycloak from 'keycloak-js';

interface KeycloakContextType {
  keycloak: Keycloak | null;
  authenticated: boolean;
  loading: boolean;
  hasRole: (role: string) => boolean;
  login: () => void;
  logout: () => void;
  token: string | undefined;
}

const KeycloakContext = createContext<KeycloakContextType | undefined>(undefined);

export const KeycloakProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [keycloak, setKeycloak] = useState<Keycloak | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const kc = new Keycloak({
      url: import.meta.env.VITE_KEYCLOAK_URL,
      realm: import.meta.env.VITE_KEYCLOAK_REALM,
      clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
    });

    kc.init({ onLoad: 'check-sso', pkceMethod: 'S256' })
      .then((auth) => {
        setKeycloak(kc);
        setAuthenticated(auth);
        setLoading(false);

        // Token refresh
        setInterval(() => {
          kc.updateToken(70).catch(() => {
            console.error('Failed to refresh token');
          });
        }, 60000);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const hasRole = (role: string): boolean => {
    return keycloak?.hasRealmRole(role) || false;
  };

  const login = () => {
    keycloak?.login();
  };

  const logout = () => {
    keycloak?.logout();
  };

  return (
    <KeycloakContext.Provider
      value={{
        keycloak,
        authenticated,
        loading,
        hasRole,
        login,
        logout,
        token: keycloak?.token,
      }}
    >
      {children}
    </KeycloakContext.Provider>
  );
};

export const useKeycloak = () => {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within KeycloakProvider');
  }
  return context;
};
```

#### 3.2.2 Axios Interceptor
Create `frontend/src/services/api.ts`:
```typescript
import axios from 'axios';
import Keycloak from 'keycloak-js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const setupInterceptors = (keycloak: Keycloak | null) => {
  api.interceptors.request.use(
    (config) => {
      if (keycloak?.token) {
        config.headers.Authorization = `Bearer ${keycloak.token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        await keycloak?.login();
      }
      return Promise.reject(error);
    }
  );
};

export default api;
```

#### 3.2.3 Protected Route Component
Create `frontend/src/components/ProtectedRoute.tsx`:
```typescript
import { Navigate } from 'react-router-dom';
import { useKeycloak } from '../contexts/KeycloakContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { authenticated, loading, hasRole } = useKeycloak();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.some((role) => hasRole(role))) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};
```

---

## Phase 4: Backend API Development (Week 3-4)

### 4.1 Protected Areas Module

#### 4.1.1 DTOs
Create `backend/src/protected-areas/dto/create-protected-area.dto.ts`:
```typescript
import { IsString, IsEnum, IsOptional, IsDateString, IsObject } from 'class-validator';
import { ProtectionType, ProtectionStatus } from '../entities/protected-area.entity';
import { Geometry } from 'geojson';

export class CreateProtectedAreaDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ProtectionType)
  protectionType: ProtectionType;

  @IsEnum(ProtectionStatus)
  @IsOptional()
  protectionStatus?: ProtectionStatus;

  @IsObject()
  geometry: Geometry;

  @IsDateString()
  @IsOptional()
  establishedDate?: string;

  @IsString()
  @IsOptional()
  managingAuthority?: string;

  @IsString()
  @IsOptional()
  legalReference?: string;
}
```

Create `backend/src/protected-areas/dto/update-protected-area.dto.ts`:
```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateProtectedAreaDto } from './create-protected-area.dto';

export class UpdateProtectedAreaDto extends PartialType(CreateProtectedAreaDto) {}
```

Create `backend/src/protected-areas/dto/query-protected-area.dto.ts`:
```typescript
import { IsOptional, IsString, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ProtectionType, ProtectionStatus } from '../entities/protected-area.entity';

export class QueryProtectedAreaDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(ProtectionType)
  protectionType?: ProtectionType;

  @IsOptional()
  @IsEnum(ProtectionStatus)
  protectionStatus?: ProtectionStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
```

#### 4.1.2 Service with Prisma
Create `backend/src/protected-areas/protected-areas.service.ts`:
```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Prisma, ProtectedArea } from '@prisma/client';
import { CreateProtectedAreaDto } from './dto/create-protected-area.dto';
import { UpdateProtectedAreaDto } from './dto/update-protected-area.dto';
import { QueryProtectedAreaDto } from './dto/query-protected-area.dto';
import * as turf from '@turf/turf';

@Injectable()
export class ProtectedAreasService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateProtectedAreaDto, userId: string): Promise<any> {
    // Calculate area
    const areaSqKm = this.calculateArea(createDto.geometry);

    // Convert GeoJSON to WKT for PostGIS
    const geometryWKT = this.geojsonToWKT(createDto.geometry);

    // Use raw SQL for spatial data insertion
    const result = await this.prisma.$executeRaw`
      INSERT INTO protected_areas (
        name, description, protection_type, protection_status, 
        geometry, area_sq_km, established_date, managing_authority, 
        legal_reference, created_by, updated_by
      ) VALUES (
        ${createDto.name}, ${createDto.description}, ${createDto.protectionType}::protection_type_enum,
        ${createDto.protectionStatus || 'Active'}::protection_status_enum,
        ST_GeomFromText(${geometryWKT}, 4326),
        ${areaSqKm}, ${createDto.establishedDate}, ${createDto.managingAuthority},
        ${createDto.legalReference}, ${userId}::uuid, ${userId}::uuid
      )
      RETURNING *
    `;

    return this.findOne(result[0].id);
  }

  async findAll(query: QueryProtectedAreaDto) {
    const { search, protectionType, protectionStatus, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = query;

    // Build where clause
    const where: Prisma.ProtectedAreaWhereInput = {
      AND: [
        search ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        } : {},
        protectionType ? { protectionType } : {},
        protectionStatus ? { protectionStatus } : {},
      ],
    };

    // Get total count
    const total = await this.prisma.protectedArea.count({ where });

    // Get paginated items
    const items = await this.prisma.$queryRaw`
      SELECT 
        id, name, description, protection_type as "protectionType", 
        protection_status as "protectionStatus",
        ST_AsGeoJSON(geometry)::json as geometry,
        area_sq_km as "areaSqKm", established_date as "establishedDate",
        managing_authority as "managingAuthority", legal_reference as "legalReference",
        created_at as "createdAt", updated_at as "updatedAt",
        created_by as "createdBy", updated_by as "updatedBy"
      FROM protected_areas
      WHERE 
        (${search ? Prisma.sql`name ILIKE ${'%' + search + '%'} OR description ILIKE ${'%' + search + '%'}` : Prisma.sql`TRUE`})
        AND (${protectionType ? Prisma.sql`protection_type = ${protectionType}::protection_type_enum` : Prisma.sql`TRUE`})
        AND (${protectionStatus ? Prisma.sql`protection_status = ${protectionStatus}::protection_status_enum` : Prisma.sql`TRUE`})
      ORDER BY ${Prisma.raw(sortBy)} ${Prisma.raw(sortOrder.toUpperCase())}
      LIMIT ${limit} OFFSET ${(page - 1) * limit}
    `;

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<any> {
    const result = await this.prisma.$queryRaw`
      SELECT 
        id, name, description, protection_type as "protectionType", 
        protection_status as "protectionStatus",
        ST_AsGeoJSON(geometry)::json as geometry,
        area_sq_km as "areaSqKm", established_date as "establishedDate",
        managing_authority as "managingAuthority", legal_reference as "legalReference",
        created_at as "createdAt", updated_at as "updatedAt",
        created_by as "createdBy", updated_by as "updatedBy"
      FROM protected_areas
      WHERE id = ${id}::uuid
    `;

    if (!result || result.length === 0) {
      throw new NotFoundException(`Protected area with ID ${id} not found`);
    }

    return result[0];
  }

  async update(id: string, updateDto: UpdateProtectedAreaDto, userId: string): Promise<any> {
    await this.findOne(id); // Check if exists

    // Recalculate area if geometry changed
    let areaSqKm = undefined;
    let geometryWKT = undefined;
    
    if (updateDto.geometry) {
      areaSqKm = this.calculateArea(updateDto.geometry);
      geometryWKT = this.geojsonToWKT(updateDto.geometry);
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];

    if (updateDto.name) {
      updates.push(`name = $${updates.length + 1}`);
      values.push(updateDto.name);
    }
    if (updateDto.description !== undefined) {
      updates.push(`description = $${updates.length + 1}`);
      values.push(updateDto.description);
    }
    if (updateDto.protectionType) {
      updates.push(`protection_type = $${updates.length + 1}::protection_type_enum`);
      values.push(updateDto.protectionType);
    }
    if (updateDto.protectionStatus) {
      updates.push(`protection_status = $${updates.length + 1}::protection_status_enum`);
      values.push(updateDto.protectionStatus);
    }
    if (geometryWKT) {
      updates.push(`geometry = ST_GeomFromText($${updates.length + 1}, 4326)`);
      values.push(geometryWKT);
    }
    if (areaSqKm !== undefined) {
      updates.push(`area_sq_km = $${updates.length + 1}`);
      values.push(areaSqKm);
    }
    if (updateDto.establishedDate !== undefined) {
      updates.push(`established_date = $${updates.length + 1}`);
      values.push(updateDto.establishedDate);
    }
    if (updateDto.managingAuthority !== undefined) {
      updates.push(`managing_authority = $${updates.length + 1}`);
      values.push(updateDto.managingAuthority);
    }
    if (updateDto.legalReference !== undefined) {
      updates.push(`legal_reference = $${updates.length + 1}`);
      values.push(updateDto.legalReference);
    }

    updates.push(`updated_by = $${updates.length + 1}::uuid`);
    values.push(userId);
    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id);

    await this.prisma.$executeRawUnsafe(
      `UPDATE protected_areas SET ${updates.join(', ')} WHERE id = $${values.length}::uuid`,
      ...values
    );

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // Check if exists
    await this.prisma.$executeRaw`DELETE FROM protected_areas WHERE id = ${id}::uuid`;
  }

  async findByBoundingBox(minLng: number, minLat: number, maxLng: number, maxLat: number) {
    return await this.prisma.$queryRaw`
      SELECT 
        id, name, description, protection_type as "protectionType", 
        protection_status as "protectionStatus",
        ST_AsGeoJSON(geometry)::json as geometry,
        area_sq_km as "areaSqKm"
      FROM protected_areas
      WHERE ST_Intersects(
        geometry,
        ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326)
      )
    `;
  }

  async getStatistics() {
    const total = await this.prisma.protectedArea.count();
    
    const totalAreaResult = await this.prisma.$queryRaw<[{ totalArea: number }]>`
      SELECT COALESCE(SUM(area_sq_km), 0) as "totalArea" FROM protected_areas
    `;

    const byType = await this.prisma.$queryRaw`
      SELECT 
        protection_type as type,
        COUNT(*)::int as count,
        COALESCE(SUM(area_sq_km), 0) as area
      FROM protected_areas
      GROUP BY protection_type
    `;

    return {
      total,
      totalArea: totalAreaResult[0]?.totalArea || 0,
      byType,
    };
  }

  private calculateArea(geometry: any): number {
    try {
      const area = turf.area(geometry);
      return parseFloat((area / 1000000).toFixed(2)); // Convert to sq km
    } catch (error) {
      return 0;
    }
  }

  private geojsonToWKT(geojson: any): string {
    // Simple MultiPolygon GeoJSON to WKT converter
    // For production, consider using a library like 'wellknown'
    const wkt = require('wellknown');
    return wkt.stringify(geojson);
  }
}
```

#### 4.1.3 Controller
Create `backend/src/protected-areas/protected-areas.controller.ts`:
```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProtectedAreasService } from './protected-areas.service';
import { CreateProtectedAreaDto } from './dto/create-protected-area.dto';
import { UpdateProtectedAreaDto } from './dto/update-protected-area.dto';
import { QueryProtectedAreaDto } from './dto/query-protected-area.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('protected-areas')
@Controller('protected-areas')
export class ProtectedAreasController {
  constructor(private readonly protectedAreasService: ProtectedAreasService) {}

  @Post()
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new protected area (Admin only)' })
  create(@Body() createDto: CreateProtectedAreaDto, @CurrentUser() user: any) {
    return this.protectedAreasService.create(createDto, user.sub);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all protected areas' })
  findAll(@Query() query: QueryProtectedAreaDto) {
    return this.protectedAreasService.findAll(query);
  }

  @Get('statistics')
  @Public()
  @ApiOperation({ summary: 'Get statistics' })
  getStatistics() {
    return this.protectedAreasService.getStatistics();
  }

  @Get('bbox')
  @Public()
  @ApiOperation({ summary: 'Get protected areas within bounding box' })
  findByBoundingBox(
    @Query('minLng') minLng: number,
    @Query('minLat') minLat: number,
    @Query('maxLng') maxLng: number,
    @Query('maxLat') maxLat: number,
  ) {
    return this.protectedAreasService.findByBoundingBox(minLng, minLat, maxLng, maxLat);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a protected area by ID' })
  findOne(@Param('id') id: string) {
    return this.protectedAreasService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a protected area (Admin only)' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateProtectedAreaDto,
    @CurrentUser() user: any,
  ) {
    return this.protectedAreasService.update(id, updateDto, user.sub);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a protected area (Admin only)' })
  remove(@Param('id') id: string) {
    return this.protectedAreasService.remove(id);
  }
}
```

#### 4.1.4 Module with Prisma
Create `backend/src/protected-areas/protected-areas.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ProtectedAreasService } from './protected-areas.service';
import { ProtectedAreasController } from './protected-areas.controller';
import { PrismaModule } from '../database/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ProtectedAreasController],
  providers: [ProtectedAreasService],
  exports: [ProtectedAreasService],
})
export class ProtectedAreasModule {}
```

### 4.2 Main Application Setup

Update `backend/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProtectedAreasModule } from './protected-areas/protected-areas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ProtectedAreasModule,
  ],
})
export class AppModule {}
```

Update `backend/src/main.ts`:
```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PrismaService } from './database/prisma.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prisma shutdown hooks
  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Protected Lands API')
    .setDescription('API for managing protected land areas')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT || 3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
```

---

## Phase 5: Frontend Development (Week 5-7)

### 5.1 Application Setup

#### 5.1.1 TanStack Router Setup
Create `frontend/src/routes/__root.tsx`:
```typescript
import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';

export const Route = createRootRoute({
  component: () => (
    <>
      <Outlet />
      {import.meta.env.DEV && <TanStackRouterDevtools />}
    </>
  ),
});
```

Create `frontend/src/routes/index.tsx`:
```typescript
import { createFileRoute } from '@tanstack/react-router';
import MapView from '../pages/MapView';

export const Route = createFileRoute('/')({
  component: MapView,
});
```

Create `frontend/src/routes/admin.tsx`:
```typescript
import { createFileRoute, redirect } from '@tanstack/react-router';
import AdminDashboard from '../pages/AdminDashboard';

export const Route = createFileRoute('/admin')({
  beforeLoad: ({ context }) => {
    if (!context.auth.authenticated) {
      throw redirect({ to: '/login' });
    }
    if (!context.auth.hasRole('admin')) {
      throw redirect({ to: '/unauthorized' });
    }
  },
  component: AdminDashboard,
});
```

Create `frontend/src/routes/protected-areas.tsx`:
```typescript
import { createFileRoute, redirect } from '@tanstack/react-router';
import ProtectedAreasList from '../pages/ProtectedAreasList';

export const Route = createFileRoute('/protected-areas')({
  beforeLoad: ({ context }) => {
    if (!context.auth.authenticated) {
      throw redirect({ to: '/login' });
    }
    if (!context.auth.hasRole('admin')) {
      throw redirect({ to: '/unauthorized' });
    }
  },
  component: ProtectedAreasList,
});
```

Create `frontend/src/App.tsx`:
```typescript
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { KeycloakProvider, useKeycloak } from './contexts/KeycloakContext';
import { routeTree } from './routeTree.gen';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/custom.scss'; // Optional: custom Bootstrap theme

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
    },
  },
});

function AppContent() {
  const auth = useKeycloak();

  const router = createRouter({
    routeTree,
    context: { auth },
    defaultPreload: 'intent',
  });

  return <RouterProvider router={router} />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <KeycloakProvider>
        <AppContent />
      </KeycloakProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
```

Create optional custom Bootstrap theme at `frontend/src/styles/custom.scss`:
```scss
// Override Bootstrap variables
$primary: #0d6efd;
$secondary: #6c757d;
$success: #198754;
$info: #0dcaf0;
$warning: #ffc107;
$danger: #dc3545;

// Import Bootstrap
@import 'bootstrap/scss/bootstrap';

// Custom styles
.map-container {
  height: 100vh;
  width: 100%;
}
```

Update `package.json` to generate route tree:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "routes:generate": "tsr generate",
    "routes:watch": "tsr watch"
  }
}
```

Create `frontend/tsr.config.json`:
```json
{
  "routesDirectory": "./src/routes",
  "generatedRouteTree": "./src/routeTree.gen.ts",
  "routeFileIgnorePrefix": "-",
  "quoteStyle": "single"
}
```

### 5.2 MapLibre Integration

#### 5.2.1 Map Component
Create `frontend/src/components/Map.tsx`:
```typescript
import React, { useRef, useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';

interface MapProps {
  onDrawCreate?: (feature: any) => void;
  onDrawUpdate?: (feature: any) => void;
  protectedAreas?: any[];
  enableDrawing?: boolean;
}

const Map: React.FC<MapProps> = ({
  onDrawCreate,
  onDrawUpdate,
  protectedAreas = [],
  enableDrawing = false,
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const draw = useRef<MapboxDraw | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://demotiles.maplibre.org/style.json', // Use your preferred style
      center: [0, 20],
      zoom: 2,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new maplibregl.ScaleControl(), 'bottom-left');

    // Drawing tools for admin
    if (enableDrawing) {
      draw.current = new MapboxDraw({
        displayControlsDefault: false,
        controls: {
          polygon: true,
          trash: true,
        },
      });
      map.current.addControl(draw.current as any, 'top-left');

      map.current.on('draw.create', (e) => {
        if (onDrawCreate) {
          onDrawCreate(e.features[0]);
        }
      });

      map.current.on('draw.update', (e) => {
        if (onDrawUpdate) {
          onDrawUpdate(e.features[0]);
        }
      });
    }

    map.current.on('load', () => {
      setLoaded(true);
    });

    return () => {
      map.current?.remove();
    };
  }, [enableDrawing]);

  useEffect(() => {
    if (!map.current || !loaded) return;

    // Add protected areas source and layer
    if (map.current.getSource('protected-areas')) {
      (map.current.getSource('protected-areas') as maplibregl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: protectedAreas,
      });
    } else {
      map.current.addSource('protected-areas', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: protectedAreas,
        },
      });

      map.current.addLayer({
        id: 'protected-areas-fill',
        type: 'fill',
        source: 'protected-areas',
        paint: {
          'fill-color': '#088',
          'fill-opacity': 0.4,
        },
      });

      map.current.addLayer({
        id: 'protected-areas-outline',
        type: 'line',
        source: 'protected-areas',
        paint: {
          'line-color': '#088',
          'line-width': 2,
        },
      });

      // Popup on click
      map.current.on('click', 'protected-areas-fill', (e) => {
        if (e.features && e.features[0]) {
          const feature = e.features[0];
          new maplibregl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(
              `<h3>${feature.properties.name}</h3>
               <p><strong>Type:</strong> ${feature.properties.protectionType}</p>
               <p><strong>Area:</strong> ${feature.properties.areaSqKm} sq km</p>`
            )
            .addTo(map.current!);
        }
      });

      map.current.on('mouseenter', 'protected-areas-fill', () => {
        map.current!.getCanvas().style.cursor = 'pointer';
      });

      map.current.on('mouseleave', 'protected-areas-fill', () => {
        map.current!.getCanvas().style.cursor = '';
      });
    }
  }, [protectedAreas, loaded]);

  return <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />;
};

export default Map;
```

### 5.3 API Service Layer with TanStack Query

Create `frontend/src/services/protectedAreasService.ts`:
```typescript
import api from './api';

export interface ProtectedArea {
  id: string;
  name: string;
  description?: string;
  protectionType: string;
  protectionStatus: string;
  geometry: any;
  areaSqKm: number;
  establishedDate?: string;
  managingAuthority?: string;
  legalReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QueryParams {
  search?: string;
  protectionType?: string;
  protectionStatus?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const protectedAreasService = {
  getAll: async (params: QueryParams = {}): Promise<PaginatedResponse<ProtectedArea>> => {
    const response = await api.get('/protected-areas', { params });
    return response.data;
  },

  getOne: async (id: string): Promise<ProtectedArea> => {
    const response = await api.get(`/protected-areas/${id}`);
    return response.data;
  },

  create: async (data: Partial<ProtectedArea>): Promise<ProtectedArea> => {
    const response = await api.post('/protected-areas', data);
    return response.data;
  },

  update: async (id: string, data: Partial<ProtectedArea>): Promise<ProtectedArea> => {
    const response = await api.patch(`/protected-areas/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    const response = await api.delete(`/protected-areas/${id}`);
    return response.data;
  },

  getByBoundingBox: async (
    minLng: number,
    minLat: number,
    maxLng: number,
    maxLat: number
  ): Promise<ProtectedArea[]> => {
    const response = await api.get('/protected-areas/bbox', {
      params: { minLng, minLat, maxLng, maxLat },
    });
    return response.data;
  },

  getStatistics: async (): Promise<any> => {
    const response = await api.get('/protected-areas/statistics');
    return response.data;
  },
};
```

### 5.4 TanStack Query Hooks

Create `frontend/src/hooks/useProtectedAreas.ts`:
```typescript
import { useQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query';
import { protectedAreasService, QueryParams, ProtectedArea } from '../services/protectedAreasService';

// Query options factory for better type safety and reusability
export const protectedAreasQueryOptions = (params: QueryParams = {}) =>
  queryOptions({
    queryKey: ['protected-areas', params],
    queryFn: () => protectedAreasService.getAll(params),
    staleTime: 60 * 1000, // 1 minute
  });

export const protectedAreaQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ['protected-area', id],
    queryFn: () => protectedAreasService.getOne(id),
    enabled: !!id,
  });

export const statisticsQueryOptions = () =>
  queryOptions({
    queryKey: ['statistics'],
    queryFn: protectedAreasService.getStatistics,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

// Hooks using query options
export const useProtectedAreas = (params: QueryParams = {}) => {
  return useQuery(protectedAreasQueryOptions(params));
};

export const useProtectedArea = (id: string) => {
  return useQuery(protectedAreaQueryOptions(id));
};

export const useStatistics = () => {
  return useQuery(statisticsQueryOptions());
};

// Mutation hooks with optimistic updates
export const useCreateProtectedArea = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: protectedAreasService.create,
    onMutate: async (newArea) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['protected-areas'] });

      // Snapshot previous value
      const previousAreas = queryClient.getQueryData(['protected-areas']);

      // Optimistically update (optional)
      // queryClient.setQueryData(['protected-areas'], (old: any) => ({
      //   ...old,
      //   items: [...old.items, { ...newArea, id: 'temp-id' }],
      // }));

      return { previousAreas };
    },
    onError: (err, newArea, context) => {
      // Rollback on error
      if (context?.previousAreas) {
        queryClient.setQueryData(['protected-areas'], context.previousAreas);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['protected-areas'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
};

export const useUpdateProtectedArea = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProtectedArea> }) =>
      protectedAreasService.update(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['protected-area', id] });

      const previousArea = queryClient.getQueryData(['protected-area', id]);

      // Optimistic update
      queryClient.setQueryData(['protected-area', id], (old: any) => ({
        ...old,
        ...data,
      }));

      return { previousArea, id };
    },
    onError: (err, variables, context) => {
      if (context?.previousArea) {
        queryClient.setQueryData(['protected-area', context.id], context.previousArea);
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['protected-areas'] });
      queryClient.invalidateQueries({ queryKey: ['protected-area', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
};

export const useDeleteProtectedArea = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: protectedAreasService.delete,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['protected-areas'] });

      const previousAreas = queryClient.getQueryData(['protected-areas']);

      return { previousAreas };
    },
    onError: (err, id, context) => {
      if (context?.previousAreas) {
        queryClient.setQueryData(['protected-areas'], context.previousAreas);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['protected-areas'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
};
```

### 5.5 Main Map View Page with Bootstrap

Create `frontend/src/pages/MapView.tsx`:
```typescript
import React, { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Button, Spinner } from 'react-bootstrap';
import Map from '../components/Map';
import { protectedAreasQueryOptions } from '../hooks/useProtectedAreas';
import { useKeycloak } from '../contexts/KeycloakContext';

const MapView: React.FC = () => {
  const { data } = useSuspenseQuery(protectedAreasQueryOptions({ limit: 1000 }));
  const { authenticated, hasRole, login } = useKeycloak();

  const features = useMemo(() => {
    if (!data?.items) return [];
    
    return data.items.map((area) => ({
      type: 'Feature',
      geometry: area.geometry,
      properties: {
        id: area.id,
        name: area.name,
        protectionType: area.protectionType,
        areaSqKm: area.areaSqKm,
      },
    }));
  }, [data]);

  return (
    <div className="position-relative" style={{ height: '100vh' }}>
      <div className="position-absolute top-0 end-0 m-3" style={{ zIndex: 1000 }}>
        {!authenticated ? (
          <Button variant="primary" onClick={login}>
            Login
          </Button>
        ) : (
          hasRole('admin') && (
            <Link to="/admin">
              <Button variant="primary">Admin Dashboard</Button>
            </Link>
          )
        )}
      </div>
      <Map protectedAreas={features} enableDrawing={false} />
    </div>
  );
};

// Loading component for Suspense
export const MapViewLoading = () => (
  <div className="d-flex align-items-center justify-content-center" style={{ height: '100vh' }}>
    <Spinner animation="border" role="status">
      <span className="visually-hidden">Loading...</span>
    </Spinner>
  </div>
);

export default MapView;
```

### 5.6 Additional Bootstrap Components Examples

Create `frontend/src/pages/ProtectedAreasList.tsx`:
```typescript
import React, { useState } from 'react';
import { Container, Row, Col, Table, Button, Form, InputGroup, Pagination, Badge } from 'react-bootstrap';
import { FaSearch, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { useProtectedAreas, useDeleteProtectedArea } from '../hooks/useProtectedAreas';
import { Link } from '@tanstack/react-router';

const ProtectedAreasList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useProtectedAreas({ page, limit: 10, search });
  const deleteMutation = useDeleteProtectedArea();

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this protected area?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h1>Protected Areas Management</h1>
        </Col>
        <Col xs="auto">
          <Link to="/protected-areas/new">
            <Button variant="primary">
              <FaPlus className="me-2" />
              Add New Area
            </Button>
          </Link>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search protected areas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
        </Col>
      </Row>

      <Row>
        <Col>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Status</th>
                <th>Area (sq km)</th>
                <th>Established</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center">Loading...</td>
                </tr>
              ) : data?.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center">No protected areas found</td>
                </tr>
              ) : (
                data?.items.map((area) => (
                  <tr key={area.id}>
                    <td>{area.name}</td>
                    <td>{area.protectionType}</td>
                    <td>
                      <Badge bg={area.protectionStatus === 'Active' ? 'success' : 'warning'}>
                        {area.protectionStatus}
                      </Badge>
                    </td>
                    <td>{area.areaSqKm?.toFixed(2)}</td>
                    <td>{area.establishedDate ? new Date(area.establishedDate).toLocaleDateString() : '-'}</td>
                    <td>
                      <Link to={`/protected-areas/${area.id}/edit`}>
                        <Button variant="outline-primary" size="sm" className="me-2">
                          <FaEdit />
                        </Button>
                      </Link>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDelete(area.id)}
                      >
                        <FaTrash />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Col>
      </Row>

      {data && data.totalPages > 1 && (
        <Row>
          <Col className="d-flex justify-content-center">
            <Pagination>
              <Pagination.First onClick={() => setPage(1)} disabled={page === 1} />
              <Pagination.Prev onClick={() => setPage(page - 1)} disabled={page === 1} />
              
              {[...Array(data.totalPages)].map((_, idx) => (
                <Pagination.Item
                  key={idx + 1}
                  active={page === idx + 1}
                  onClick={() => setPage(idx + 1)}
                >
                  {idx + 1}
                </Pagination.Item>
              ))}
              
              <Pagination.Next onClick={() => setPage(page + 1)} disabled={page === data.totalPages} />
              <Pagination.Last onClick={() => setPage(data.totalPages)} disabled={page === data.totalPages} />
            </Pagination>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ProtectedAreasList;
```

Create `frontend/src/pages/AdminDashboard.tsx`:
```typescript
import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaMapMarkedAlt, FaChartBar, FaUsers } from 'react-icons/fa';
import { useStatistics } from '../hooks/useProtectedAreas';

const AdminDashboard: React.FC = () => {
  const { data: stats, isLoading } = useStatistics();

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h1>Admin Dashboard</h1>
        </Col>
      </Row>

      <Row className="g-4">
        <Col md={4}>
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <FaMapMarkedAlt size={40} className="text-primary me-3" />
                <div>
                  <Card.Title className="mb-1">Total Protected Areas</Card.Title>
                  <h2 className="mb-0">{isLoading ? '...' : stats?.total || 0}</h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <FaChartBar size={40} className="text-success me-3" />
                <div>
                  <Card.Title className="mb-1">Total Coverage</Card.Title>
                  <h2 className="mb-0">
                    {isLoading ? '...' : `${stats?.totalArea?.toFixed(0) || 0} km²`}
                  </h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <FaUsers size={40} className="text-info me-3" />
                <div>
                  <Card.Title className="mb-1">Protection Types</Card.Title>
                  <h2 className="mb-0">
                    {isLoading ? '...' : stats?.byType?.length || 0}
                  </h2>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <Card.Title className="mb-0">Coverage by Protection Type</Card.Title>
            </Card.Header>
            <Card.Body>
              {isLoading ? (
                <p>Loading statistics...</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Count</th>
                        <th>Total Area (km²)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats?.byType?.map((type: any) => (
                        <tr key={type.type}>
                          <td>{type.type}</td>
                          <td>{type.count}</td>
                          <td>{parseFloat(type.area).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
```

---

## Phase 6: Testing Strategy (Week 8)

### 6.0 Test-Driven Development (TDD) Philosophy - MANDATORY

**TDD Workflow (Red-Green-Refactor):**
1. 🔴 **Red:** Write a failing test first
2. 🟢 **Green:** Write minimal code to make the test pass
3. 🔵 **Refactor:** Improve code quality while keeping tests green

**TDD is MANDATORY for:**
- All business logic (services, utilities, calculations)
- API endpoints (controllers)
- React hooks and custom utilities
- State management logic
- Data transformations

**TDD Process:**
```
Write Test → Run Test (Fail) → Write Code → Run Test (Pass) → Refactor → Commit
```

**Definition of Done for Each Story:**
- ✅ **Test written FIRST** (before implementation)
- ✅ Code implemented following TDD cycle
- ✅ Unit tests written and passing (>80% coverage for business logic)
- ✅ Integration tests for API endpoints (backend)
- ✅ E2E tests written using Playwright (frontend flows)
- ✅ All tests passing locally AND in CI/CD pipeline
- ✅ Code meets linting and formatting standards
- ✅ Code review completed with test review
- ✅ Documentation updated
- ✅ GitHub Actions CI/CD passing (all stages)
- ✅ Deployed to staging environment
- ✅ Manual QA verification completed

**Testing Pyramid:**
- **Unit Tests (70%):** Fast, isolated tests for business logic (TDD)
- **Integration Tests (20%):** API endpoints, database interactions (TDD)
- **E2E Tests (10%):** Critical user journeys with Playwright

### 6.1 Backend Testing

#### 6.1.1 Unit Tests Example with Prisma
Create `backend/src/protected-areas/protected-areas.service.spec.ts`:
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { ProtectedAreasService } from './protected-areas.service';
import { PrismaService } from '../database/prisma.service';

describe('ProtectedAreasService', () => {
  let service: ProtectedAreasService;
  let prisma: PrismaService;

  const mockPrismaService = {
    protectedArea: {
      count: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $executeRaw: jest.fn(),
    $executeRawUnsafe: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProtectedAreasService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ProtectedAreasService>(ProtectedAreasService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should calculate statistics', async () => {
    mockPrismaService.protectedArea.count.mockResolvedValue(10);
    mockPrismaService.$queryRaw.mockResolvedValue([{ totalArea: 5000 }]);
    
    const stats = await service.getStatistics();
    
    expect(stats.total).toBe(10);
    expect(mockPrismaService.protectedArea.count).toHaveBeenCalled();
  });

  // Add more tests...
});
```

#### 6.1.2 Integration Tests Example
Create `backend/test/protected-areas.e2e-spec.ts`:
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('ProtectedAreasController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    
    prisma = app.get<PrismaService>(PrismaService);
    
    await app.init();

    // TODO: Get admin token from Keycloak test user
    // adminToken = await getKeycloakToken('admin', 'admin');
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe('/protected-areas (GET)', () => {
    it('should return paginated protected areas', () => {
      return request(app.getHttpServer())
        .get('/protected-areas')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('items');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
        });
    });

    it('should filter by protection type', () => {
      return request(app.getHttpServer())
        .get('/protected-areas?protectionType=NATIONAL_PARK')
        .expect(200);
    });
  });

  describe('/protected-areas (POST)', () => {
    it('should create a protected area with admin role', () => {
      return request(app.getHttpServer())
        .post('/protected-areas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test National Park',
          protectionType: 'NATIONAL_PARK',
          geometry: {
            type: 'MultiPolygon',
            coordinates: [[[[-110.5, 44.2], [-110.0, 44.2], [-110.0, 45.0], [-110.5, 45.0], [-110.5, 44.2]]]],
          },
        })
        .expect(201);
    });

    it('should reject creation without authentication', () => {
      return request(app.getHttpServer())
        .post('/protected-areas')
        .send({
          name: 'Unauthorized Area',
          protectionType: 'NATIONAL_PARK',
        })
        .expect(401);
    });
  });

  describe('/protected-areas/:id (PATCH)', () => {
    it('should update a protected area with admin role', async () => {
      // Create a test area first
      const createRes = await request(app.getHttpServer())
        .post('/protected-areas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Original Name',
          protectionType: 'NATIONAL_PARK',
        });

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .patch(`/protected-areas/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Name' })
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('Updated Name');
        });
    });
  });

  describe('/protected-areas/:id (DELETE)', () => {
    it('should delete a protected area with admin role', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/protected-areas')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'To Be Deleted',
          protectionType: 'NATIONAL_PARK',
        });

      const id = createRes.body.id;

      return request(app.getHttpServer())
        .delete(`/protected-areas/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });
  });
});
```

### 6.2 Frontend Unit Testing

#### 6.2.1 Component Test Example
Create `frontend/src/components/Map.test.tsx`:
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Map from './Map';

describe('Map Component', () => {
  it('renders map container', () => {
    render(<Map />);
    // Add assertions
  });
});
```

#### 6.2.2 Vitest Config
Update `frontend/vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.spec.ts',
        '**/*.test.ts',
      ],
    },
  },
});
```

Create `frontend/src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
```

### 6.3 E2E Testing with Playwright

#### 6.3.1 Playwright Configuration
Create `frontend/playwright.config.ts`:
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    // Mobile viewports
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],

  webServer: {
    command: 'pnpm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

#### 6.3.2 E2E Test Examples

Create `frontend/e2e/auth.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should display login button when not authenticated', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /login/i })).toBeVisible();
  });

  test('should redirect to Keycloak login page on login click', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /login/i }).click();
    await expect(page).toHaveURL(/.*keycloak.*/);
  });

  test('should login with admin credentials', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /login/i }).click();
    
    // Wait for Keycloak login page
    await page.waitForURL(/.*keycloak.*/);
    
    // Fill in credentials
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin');
    await page.click('input[type="submit"]');
    
    // Should redirect back to app
    await page.waitForURL('/');
    
    // Should show Admin Dashboard button
    await expect(page.getByRole('button', { name: /admin dashboard/i })).toBeVisible();
  });
});
```

Create `frontend/e2e/map-view.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';

test.describe('Map View', () => {
  test('should load map on homepage', async ({ page }) => {
    await page.goto('/');
    
    // Wait for MapLibre to load
    await page.waitForSelector('.maplibregl-canvas', { timeout: 10000 });
    
    // Check that map canvas is visible
    const mapCanvas = page.locator('.maplibregl-canvas');
    await expect(mapCanvas).toBeVisible();
  });

  test('should display protected areas on map', async ({ page }) => {
    await page.goto('/');
    
    // Wait for map and data to load
    await page.waitForSelector('.maplibregl-canvas');
    await page.waitForTimeout(2000); // Wait for data fetch
    
    // Check for map controls
    await expect(page.locator('.maplibregl-ctrl-zoom-in')).toBeVisible();
    await expect(page.locator('.maplibregl-ctrl-zoom-out')).toBeVisible();
  });

  test('should show popup when clicking protected area', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.maplibregl-canvas');
    
    // Click on a protected area (coordinates depend on your data)
    const canvas = page.locator('.maplibregl-canvas');
    await canvas.click({ position: { x: 400, y: 300 } });
    
    // Check for popup
    await expect(page.locator('.maplibregl-popup')).toBeVisible({ timeout: 5000 });
  });
});
```

Create `frontend/e2e/protected-areas-crud.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';

test.describe('Protected Areas CRUD Operations', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin before each test
    await page.goto('/');
    await page.getByRole('button', { name: /login/i }).click();
    await page.waitForURL(/.*keycloak.*/);
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin');
    await page.click('input[type="submit"]');
    await page.waitForURL('/');
  });

  test('should navigate to protected areas list', async ({ page }) => {
    await page.goto('/admin');
    await page.getByRole('link', { name: /protected areas/i }).click();
    await expect(page).toHaveURL('/protected-areas');
    await expect(page.getByRole('heading', { name: /protected areas management/i })).toBeVisible();
  });

  test('should display protected areas table', async ({ page }) => {
    await page.goto('/protected-areas');
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /name/i })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /type/i })).toBeVisible();
  });

  test('should search protected areas', async ({ page }) => {
    await page.goto('/protected-areas');
    
    const searchInput = page.getByPlaceholder(/search protected areas/i);
    await searchInput.fill('Yellowstone');
    await page.waitForTimeout(500); // Debounce delay
    
    // Table should update with filtered results
    const tableRows = page.getByRole('row');
    await expect(tableRows).toContainText('Yellowstone');
  });

  test('should create new protected area', async ({ page }) => {
    await page.goto('/protected-areas');
    await page.getByRole('button', { name: /add new area/i }).click();
    
    await expect(page).toHaveURL('/protected-areas/new');
    
    // Fill in form
    await page.fill('input[name="name"]', 'Test National Park');
    await page.selectOption('select[name="protectionType"]', 'NATIONAL_PARK');
    await page.fill('textarea[name="description"]', 'Test description');
    
    // Draw polygon on map (this would require drawing tool interaction)
    // await page.click('.mapbox-gl-draw_polygon');
    
    await page.getByRole('button', { name: /save/i }).click();
    
    // Should redirect to list
    await expect(page).toHaveURL('/protected-areas');
    
    // Should show success message
    await expect(page.getByText(/successfully created/i)).toBeVisible();
  });

  test('should edit protected area', async ({ page }) => {
    await page.goto('/protected-areas');
    
    // Click edit button on first row
    await page.getByRole('button', { name: /edit/i }).first().click();
    
    await expect(page).toHaveURL(/\/protected-areas\/.*\/edit/);
    
    // Update name
    const nameInput = page.locator('input[name="name"]');
    await nameInput.clear();
    await nameInput.fill('Updated Protected Area Name');
    
    await page.getByRole('button', { name: /save/i }).click();
    
    // Should redirect to list
    await expect(page).toHaveURL('/protected-areas');
    
    // Should show success message
    await expect(page.getByText(/successfully updated/i)).toBeVisible();
  });

  test('should delete protected area', async ({ page }) => {
    await page.goto('/protected-areas');
    
    // Click delete button on first row
    page.on('dialog', dialog => dialog.accept()); // Auto-accept confirmation
    await page.getByRole('button', { name: /delete/i }).first().click();
    
    // Should show success message
    await expect(page.getByText(/successfully deleted/i)).toBeVisible();
  });

  test('should paginate through protected areas', async ({ page }) => {
    await page.goto('/protected-areas');
    
    // Check pagination exists
    const pagination = page.locator('.pagination');
    await expect(pagination).toBeVisible();
    
    // Click next page
    await page.getByRole('button', { name: /next/i }).click();
    
    // URL should update with page parameter
    await expect(page).toHaveURL(/page=2/);
  });
});
```

Create `frontend/e2e/admin-dashboard.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin
    await page.goto('/');
    await page.getByRole('button', { name: /login/i }).click();
    await page.waitForURL(/.*keycloak.*/);
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin');
    await page.click('input[type="submit"]');
    await page.waitForURL('/');
  });

  test('should display dashboard statistics', async ({ page }) => {
    await page.goto('/admin');
    
    await expect(page.getByText(/total protected areas/i)).toBeVisible();
    await expect(page.getByText(/total coverage/i)).toBeVisible();
    await expect(page.getByText(/protection types/i)).toBeVisible();
  });

  test('should display statistics by protection type', async ({ page }) => {
    await page.goto('/admin');
    
    await expect(page.getByRole('heading', { name: /coverage by protection type/i })).toBeVisible();
    
    const table = page.getByRole('table');
    await expect(table).toBeVisible();
    await expect(table).toContainText('Type');
    await expect(table).toContainText('Count');
    await expect(table).toContainText('Total Area');
  });

  test('should load statistics data', async ({ page }) => {
    await page.goto('/admin');
    
    // Wait for statistics to load
    await page.waitForTimeout(1000);
    
    // Statistics should show numbers (not "...")
    const totalAreas = page.locator('text=/\\d+/').first();
    await expect(totalAreas).toBeVisible();
  });
});
```

Create `frontend/e2e/accessibility.spec.ts`:
```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {
  test('homepage should not have accessibility violations', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('admin dashboard should not have accessibility violations', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByRole('button', { name: /login/i }).click();
    await page.waitForURL(/.*keycloak.*/);
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin');
    await page.click('input[type="submit"]');
    await page.waitForURL('/');
    
    await page.goto('/admin');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('protected areas list should not have accessibility violations', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByRole('button', { name: /login/i }).click();
    await page.waitForURL(/.*keycloak.*/);
    await page.fill('input[name="username"]', 'admin');
    await page.fill('input[name="password"]', 'admin');
    await page.click('input[type="submit"]');
    await page.waitForURL('/');
    
    await page.goto('/protected-areas');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
```

#### 6.3.3 Playwright Test Utilities

Create `frontend/e2e/helpers/auth.ts`:
```typescript
import { Page } from '@playwright/test';

export async function loginAsAdmin(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /login/i }).click();
  await page.waitForURL(/.*keycloak.*/);
  await page.fill('input[name="username"]', 'admin');
  await page.fill('input[name="password"]', 'admin');
  await page.click('input[type="submit"]');
  await page.waitForURL('/');
}

export async function loginAsViewer(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /login/i }).click();
  await page.waitForURL(/.*keycloak.*/);
  await page.fill('input[name="username"]', 'viewer');
  await page.fill('input[name="password"]', 'viewer');
  await page.click('input[type="submit"]');
  await page.waitForURL('/');
}

export async function logout(page: Page) {
  await page.getByRole('button', { name: /logout/i }).click();
  await page.waitForURL('/');
}
```

Create `frontend/e2e/helpers/map.ts`:
```typescript
import { Page, expect } from '@playwright/test';

export async function waitForMapToLoad(page: Page) {
  await page.waitForSelector('.maplibregl-canvas', { timeout: 10000 });
  await page.waitForTimeout(1000); // Additional time for tiles to load
}

export async function clickOnMap(page: Page, x: number, y: number) {
  const canvas = page.locator('.maplibregl-canvas');
  await canvas.click({ position: { x, y } });
}

export async function verifyPopupVisible(page: Page) {
  await expect(page.locator('.maplibregl-popup')).toBeVisible({ timeout: 5000 });
}
```

#### 6.3.4 Update package.json Scripts

Add to `frontend/package.json`:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:report": "playwright show-report",
    "routes:generate": "tsr generate",
    "routes:watch": "tsr watch"
  }
}
```

---

## Phase 7: CI/CD with GitHub Actions (Week 8-9)

### 7.1 GitHub Actions Workflow

#### 7.1.1 Main CI/CD Pipeline
Create `.github/workflows/ci-cd.yml`:
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME_BACKEND: ${{ github.repository }}/backend
  IMAGE_NAME_FRONTEND: ${{ github.repository }}/frontend

jobs:
  # Job 1: Lint and Format Check
  lint:
    name: Lint and Format Check
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'
          
      - name: Setup pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 'latest'

      - name: Install backend dependencies
        working-directory: ./backend
        run: pnpm install --frozen-lockfile

      - name: Lint backend
        working-directory: ./backend
        run: pnpm run lint

      - name: Format check backend
        working-directory: ./backend
        run: pnpm run format:check

      - name: Install frontend dependencies
        working-directory: ./frontend
        run: pnpm install --frozen-lockfile

      - name: Lint frontend
        working-directory: ./frontend
        run: pnpm run lint

      - name: Format check frontend
        working-directory: ./frontend
        run: pnpm run format:check

  # Job 2: Backend Unit & Integration Tests
  backend-tests:
    name: Backend Tests
    runs-on: ubuntu-latest
    needs: lint
    
    services:
      postgres:
        image: postgis/postgis:18-3.5
        env:
          POSTGRES_DB: protected_lands_test
          POSTGRES_USER: gisadmin
          POSTGRES_PASSWORD: gispassword
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: Setup pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 'latest'

      - name: Install dependencies
        working-directory: ./backend
        run: pnpm install --frozen-lockfile

      - name: Generate Prisma Client
        working-directory: ./backend
        run: npx prisma generate

      - name: Run database migrations
        working-directory: ./backend
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://gisadmin:gispassword@localhost:5432/protected_lands_test

      - name: Run unit tests
        working-directory: ./backend
        run: pnpm run test
        env:
          DATABASE_URL: postgresql://gisadmin:gispassword@localhost:5432/protected_lands_test

      - name: Run integration tests
        working-directory: ./backend
        run: pnpm run test:e2e
        env:
          DATABASE_URL: postgresql://gisadmin:gispassword@localhost:5432/protected_lands_test

      - name: Generate coverage report
        working-directory: ./backend
        run: pnpm run test:cov
        env:
          DATABASE_URL: postgresql://gisadmin:gispassword@localhost:5432/protected_lands_test

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: ./backend/coverage/lcov.info
          flags: backend
          name: backend-coverage

  # Job 3: Frontend Unit Tests
  frontend-tests:
    name: Frontend Unit Tests
    runs-on: ubuntu-latest
    needs: lint
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: Setup pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 'latest'

      - name: Install dependencies
        working-directory: ./frontend
        run: pnpm install --frozen-lockfile

      - name: Generate TanStack Router routes
        working-directory: ./frontend
        run: pnpm run routes:generate

      - name: Run unit tests
        working-directory: ./frontend
        run: pnpm run test

      - name: Generate coverage report
        working-directory: ./frontend
        run: pnpm run test:coverage

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: ./frontend/coverage/lcov.info
          flags: frontend
          name: frontend-coverage

  # Job 4: Build Docker Images
  build:
    name: Build Docker Images
    runs-on: ubuntu-latest
    needs: [backend-tests, frontend-tests]
    
    permissions:
      contents: read
      packages: write

    strategy:
      matrix:
        service: [backend, frontend]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ github.repository }}/${{ matrix.service }}
          tags: |
            type=ref,event=branch
            type=ref,event=pr
            type=sha,prefix={{branch}}-
            type=raw,value=latest,enable={{is_default_branch}}

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: ./${{ matrix.service }}
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # Job 5: E2E Tests with Playwright
  e2e-tests:
    name: End-to-End Tests
    runs-on: ubuntu-latest
    needs: build
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Pull Docker images
        run: |
          docker pull ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_BACKEND }}:${{ github.sha }}
          docker pull ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_FRONTEND }}:${{ github.sha }}

      - name: Create Docker network
        run: docker network create gis-test-network

      - name: Start PostgreSQL with PostGIS
        run: |
          docker run -d \
            --name postgres \
            --network gis-test-network \
            -e POSTGRES_DB=protected_lands \
            -e POSTGRES_USER=gisadmin \
            -e POSTGRES_PASSWORD=gispassword \
            -p 5432:5432 \
            --health-cmd "pg_isready -U gisadmin" \
            --health-interval 10s \
            --health-timeout 5s \
            --health-retries 5 \
            postgis/postgis:18-3.5

      - name: Wait for PostgreSQL to be healthy
        run: |
          timeout 60 bash -c 'until docker exec postgres pg_isready -U gisadmin; do sleep 2; done'

      - name: Start Keycloak
        run: |
          docker run -d \
            --name keycloak \
            --network gis-test-network \
            -e KEYCLOAK_ADMIN=admin \
            -e KEYCLOAK_ADMIN_PASSWORD=admin \
            -e KC_DB=postgres \
            -e KC_DB_URL=jdbc:postgresql://postgres:5432/keycloak \
            -e KC_DB_USERNAME=gisadmin \
            -e KC_DB_PASSWORD=gispassword \
            -e KC_HOSTNAME=localhost \
            -e KC_HTTP_ENABLED=true \
            -p 8080:8080 \
            quay.io/keycloak/keycloak:26.0 start-dev

      - name: Wait for Keycloak to be ready
        run: |
          timeout 120 bash -c 'until curl -f http://localhost:8080/health/ready; do sleep 5; done'

      - name: Configure Keycloak realm and users
        run: |
          # Get admin token
          TOKEN=$(curl -s -X POST "http://localhost:8080/realms/master/protocol/openid-connect/token" \
            -H "Content-Type: application/x-www-form-urlencoded" \
            -d "username=admin" \
            -d "password=admin" \
            -d "grant_type=password" \
            -d "client_id=admin-cli" | jq -r '.access_token')
          
          # Create realm
          curl -X POST "http://localhost:8080/admin/realms" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"realm":"protected-lands","enabled":true}'
          
          # Create admin role
          curl -X POST "http://localhost:8080/admin/realms/protected-lands/roles" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"name":"admin"}'
          
          # Create test admin user
          curl -X POST "http://localhost:8080/admin/realms/protected-lands/users" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"username":"admin","enabled":true,"credentials":[{"type":"password","value":"admin","temporary":false}]}'

      - name: Start Backend container
        run: |
          docker run -d \
            --name backend \
            --network gis-test-network \
            -e DATABASE_URL=postgresql://gisadmin:gispassword@postgres:5432/protected_lands \
            -e KEYCLOAK_URL=http://keycloak:8080 \
            -e KEYCLOAK_REALM=protected-lands \
            -e KEYCLOAK_CLIENT_ID=protected-lands-api \
            -e KEYCLOAK_CLIENT_SECRET=test-secret \
            -e PORT=3000 \
            -e NODE_ENV=test \
            -e CORS_ORIGIN=http://localhost:5173 \
            -p 3000:3000 \
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_BACKEND }}:${{ github.sha }}

      - name: Wait for backend to be ready
        run: |
          timeout 60 bash -c 'until curl -f http://localhost:3000/api; do sleep 2; done'

      - name: Start Frontend container
        run: |
          docker run -d \
            --name frontend \
            --network gis-test-network \
            -e VITE_API_URL=http://localhost:3000 \
            -e VITE_KEYCLOAK_URL=http://localhost:8080 \
            -e VITE_KEYCLOAK_REALM=protected-lands \
            -e VITE_KEYCLOAK_CLIENT_ID=protected-lands-frontend \
            -p 5173:80 \
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_FRONTEND }}:${{ github.sha }}

      - name: Wait for frontend to be ready
        run: |
### Week 2: Backend Foundation (TDD + OGC Compliance)
6. **Week 2:** Complete backend API with OGC API compliance (TDD)
   - DoD: **Tests written first for all endpoints**, **OGC API - Features endpoints implemented**, All endpoints implemented, OpenAPI 3.0 docs complete, OGC conformance tests passing, integration tests passing, **CI running backend tests**
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: Setup pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 'latest'

      - name: Install Playwright dependencies
        working-directory: ./frontend
        run: |
          pnpm install --frozen-lockfile
          pnpx playwright install --with-deps

      - name: Run Playwright E2E tests
        working-directory: ./frontend
        run: pnpm run test:e2e
        env:
          CI: true
          PLAYWRIGHT_BASE_URL: http://localhost:5173

      - name: Upload Playwright report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: frontend/playwright-report/
          retention-days: 30

      - name: Upload Playwright test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-results
          path: frontend/test-results/
          retention-days: 30

      - name: Collect container logs on failure
        if: failure()
        run: |
          docker logs backend > backend-logs.txt
          docker logs frontend > frontend-logs.txt
          docker logs keycloak > keycloak-logs.txt
          docker logs postgres > postgres-logs.txt

      - name: Upload container logs
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: container-logs
          path: |
            backend-logs.txt
            frontend-logs.txt
            keycloak-logs.txt
            postgres-logs.txt
          retention-days: 7

      - name: Cleanup containers
        if: always()
        run: |
          docker stop frontend backend keycloak postgres || true
          docker rm frontend backend keycloak postgres || true
          docker network rm gis-test-network || true

  # Job 6: Security Scanning
  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    needs: build
    
    permissions:
      contents: read
      security-events: write

    strategy:
      matrix:
        service: [backend, frontend]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Pull Docker image
        run: docker pull ${{ env.REGISTRY }}/${{ github.repository }}/${{ matrix.service }}:${{ github.sha }}

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${{ env.REGISTRY }}/${{ github.repository }}/${{ matrix.service }}:${{ github.sha }}
          format: 'sarif'
          output: 'trivy-results-${{ matrix.service }}.sarif'

      - name: Upload Trivy results to GitHub Security
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: 'trivy-results-${{ matrix.service }}.sarif'
          category: ${{ matrix.service }}

  # Job 7: Deploy to Staging (on main branch only)
  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: [e2e-tests, security-scan]
    if: github.ref == 'refs/heads/main'
    
    environment:
      name: staging
      url: https://staging.example.com

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Deploy to staging
        run: |
          echo "Deploying to staging environment..."
          # Add your deployment script here
          # e.g., kubectl, docker-compose, Azure CLI, etc.

      - name: Run smoke tests
        run: |
          echo "Running smoke tests..."
          # Add smoke test commands here
```

#### 7.1.2 Pull Request Workflow
Create `.github/workflows/pr-checks.yml`:
```yaml
name: Pull Request Checks

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  pr-validation:
    name: PR Validation
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Check PR title format
        run: |
          PR_TITLE="${{ github.event.pull_request.title }}"
          if [[ ! "$PR_TITLE" =~ ^(feat|fix|docs|style|refactor|test|chore)(\(.+\))?: .+ ]]; then
            echo "PR title must follow conventional commits format"
            echo "Examples: feat: add new feature, fix(auth): resolve login issue"
            exit 1
          fi

      - name: Check for test files
        run: |
          CHANGED_FILES=$(git diff --name-only origin/${{ github.base_ref }}...HEAD)
          SRC_FILES=$(echo "$CHANGED_FILES" | grep -E '\.(ts|tsx)$' | grep -v '\.spec\.' | grep -v '\.test\.' || true)
          TEST_FILES=$(echo "$CHANGED_FILES" | grep -E '\.(spec|test)\.(ts|tsx)$' || true)
          
          if [ -n "$SRC_FILES" ] && [ -z "$TEST_FILES" ]; then
            echo "⚠️ Warning: Source files changed but no test files found"
            echo "TDD is mandatory. Please ensure tests are included."
            exit 1
          fi

      - name: Comment on PR
        if: failure()
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '⚠️ **TDD Reminder**: This PR appears to be missing tests. Please ensure all new code has corresponding tests written first (TDD).'
            })
```

#### 7.1.3 Coverage Report Workflow
Create `.github/workflows/coverage.yml`:
```yaml
name: Coverage Report

on:
  push:
    branches: [main]

jobs:
  coverage:
    name: Generate Coverage Report
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: Setup pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 'latest'

      - name: Generate backend coverage
        working-directory: ./backend
        run: |
          pnpm install --frozen-lockfile
          pnpm run test:cov

      - name: Generate frontend coverage
        working-directory: ./frontend
        run: |
          pnpm install --frozen-lockfile
          pnpm run test:coverage

      - name: Upload to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: ./backend/coverage/lcov.info,./frontend/coverage/lcov.info
          token: ${{ secrets.CODECOV_TOKEN }}

      - name: Coverage Badge
        uses: cicirello/jacoco-badge-generator@v2
        with:
          badges-directory: badges
          generate-branches-badge: true
          generate-summary: true
```

### 7.2 Repository Setup

#### 7.2.1 Branch Protection Rules
Configure in GitHub repository settings:

**For `main` branch:**
- ✅ Require pull request before merging
- ✅ Require approvals: 1
- ✅ Require status checks to pass before merging:
  - `lint`
  - `backend-tests`
  - `frontend-tests`
  - `build`
  - `e2e-tests`
  - `security-scan`
- ✅ Require branches to be up to date before merging
- ✅ Require conversation resolution before merging
- ✅ Require signed commits
- ✅ Include administrators

**For `develop` branch:**
- ✅ Require pull request before merging
- ✅ Require status checks to pass before merging
- ✅ Require branches to be up to date before merging

#### 7.2.2 GitHub Secrets Configuration
Add these secrets in repository settings:

```
CODECOV_TOKEN=<your-codecov-token>
```

For deployment (if using cloud providers):
```
AZURE_CREDENTIALS=<azure-service-principal>
AWS_ACCESS_KEY_ID=<aws-key>
AWS_SECRET_ACCESS_KEY=<aws-secret>
```

### 7.3 Local Development Scripts

#### 7.3.1 Update package.json Scripts

**Backend `package.json`:**
```json
{
  "scripts": {
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "format:check": "prettier --check \"src/**/*.ts\" \"test/**/*.ts\"",
    "lint": "eslint \"{src,test}/**/*.ts\"",
    "lint:fix": "eslint \"{src,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio",
    "docker:build": "docker build -t gis-backend .",
    "docker:run": "docker run -p 3000:3000 gis-backend"
  }
}
```

**Frontend `package.json`:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx}\"",
    "lint": "eslint src --ext ts,tsx",
    "lint:fix": "eslint src --ext ts,tsx --fix",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:report": "playwright show-report",
    "routes:generate": "tsr generate",
    "routes:watch": "tsr watch",
    "docker:build": "docker build -t gis-frontend .",
    "docker:run": "docker run -p 5173:80 gis-frontend"
  }
}
```

---

## Phase 8: Deployment (Week 9)

### 8.1 Production Environment Variables

#### Backend `.env.production`:
```env
DATABASE_HOST=<production-db-host>
DATABASE_PORT=5432
DATABASE_USER=<production-db-user>
DATABASE_PASSWORD=<production-db-password>
DATABASE_NAME=protected_lands

PORT=3000
NODE_ENV=production

KEYCLOAK_URL=<production-keycloak-url>
KEYCLOAK_REALM=protected-lands
KEYCLOAK_CLIENT_ID=protected-lands-api
KEYCLOAK_CLIENT_SECRET=<production-secret>

CORS_ORIGIN=<production-frontend-url>
```

#### Frontend `.env.production`:
```env
VITE_API_URL=<production-api-url>
VITE_KEYCLOAK_URL=<production-keycloak-url>
VITE_KEYCLOAK_REALM=protected-lands
VITE_KEYCLOAK_CLIENT_ID=protected-lands-frontend
```

### 8.2 Docker Deployment

#### 8.2.1 Backend Dockerfile
Create `backend/Dockerfile`:
```dockerfile
FROM node:24-alpine AS builder

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

FROM node:24-alpine

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]
```

#### 8.2.2 Frontend Dockerfile
Create `frontend/Dockerfile`:
```dockerfile
FROM node:24-alpine AS builder

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# Generate TanStack Router routes
RUN pnpm run routes:generate

# Build the application
RUN pnpm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 8.3 Production Docker Compose

Create `docker/docker-compose.prod.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgis/postgis:18-3.5
    environment:
      POSTGRES_DB: protected_lands
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER} -d protected_lands"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: always
    networks:
      - gis-network

  keycloak:
    image: quay.io/keycloak/keycloak:26.0
    environment:
      KC_DB: postgres
      KC_DB_URL: jdbc:postgresql://postgres:5432/keycloak
      KC_DB_USERNAME: ${DB_USER}
      KC_DB_PASSWORD: ${DB_PASSWORD}
      KC_HOSTNAME: ${KEYCLOAK_HOSTNAME}
      KC_HOSTNAME_STRICT: false
      KC_PROXY: edge
      KC_HTTP_ENABLED: true
      KC_HEALTH_ENABLED: true
      KC_METRICS_ENABLED: true
      KEYCLOAK_ADMIN: ${KEYCLOAK_ADMIN}
      KEYCLOAK_ADMIN_PASSWORD: ${KEYCLOAK_ADMIN_PASSWORD}
    ports:
      - "8080:8080"
    command: start
    depends_on:
      postgres:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "exec 3<>/dev/tcp/localhost/8080 && echo -e 'GET /health/ready HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n' >&3 && cat <&3 | grep -q '200 OK'"]
      interval: 10s
      timeout: 5s
      retries: 30
    restart: always
    networks:
      - gis-network

  backend:
    build: ../backend
    environment:
      DATABASE_HOST: postgres
      DATABASE_PORT: 5432
      DATABASE_USER: ${DB_USER}
      DATABASE_PASSWORD: ${DB_PASSWORD}
      DATABASE_NAME: protected_lands
      KEYCLOAK_URL: http://keycloak:8080
      KEYCLOAK_REALM: protected-lands
      KEYCLOAK_CLIENT_ID: protected-lands-api
      KEYCLOAK_CLIENT_SECRET: ${KEYCLOAK_CLIENT_SECRET}
      NODE_ENV: production
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy
      keycloak:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: always
    networks:
      - gis-network

  frontend:
    build: ../frontend
    ports:
      - "80:80"
    depends_on:
      backend:
        condition: service_healthy
    restart: always
    networks:
      - gis-network

volumes:
  postgres_data:

networks:
  gis-network:
    driver: bridge
```

---

## Development Workflow

### TDD Development Cycle (MANDATORY)

#### Example TDD Workflow for a Feature:

**Scenario: Add search functionality to protected areas**

```bash
# Step 1: Write failing test FIRST (Red)
cd backend/src/protected-areas
# Create test file: protected-areas.service.spec.ts

# Step 2: Run test (should fail)
pnpm run test protected-areas.service.spec.ts

# Step 3: Write minimal implementation (Green)
# Update protected-areas.service.ts

# Step 4: Run test (should pass)
#### Run Tests (TDD Workflow):
```powershell
# TDD Cycle: Write test first, then implement
# Backend TDD
cd backend
pnpm run test:watch        # Watch mode for TDD (Red-Green-Refactor)
pnpm run test              # Run all unit tests
pnpm run test:e2e          # Integration tests
pnpm run test:cov          # Coverage report (should be >80%)

# Frontend TDD
cd frontend
pnpm run test              # Watch mode by default (TDD)
pnpm run test:ui           # Visual TDD with Vitest UI
pnpm run test:coverage     # Unit test coverage

# E2E tests with Playwright (after implementation)
pnpm run test:e2e          # Run all E2E tests headless (CI mode)
pnpm run test:e2e:ui       # Run E2E tests in UI mode
pnpm run test:e2e:headed   # Run E2E tests in headed mode (see browser)
pnpm run test:e2e:debug    # Debug E2E tests
pnpm run test:e2e:report   # View HTML report

# Run all tests before commit
cd backend && pnpm run test && pnpm run test:e2e
cd ../frontend && pnpm run test && pnpm run test:e2e
```: [Red-Green-Refactor cycle completed | Test-first approach]
Tests: [unit/integration/e2e]
Coverage: [percentage]
```

### Daily Development Commands

#### Start Development Environment:
```powershell
# Start Postgres and Keycloak
cd docker
docker-compose up -d

# Start Backend (in new terminal)
cd backend
pnpm run start:dev

# Start Frontend with route generation (in new terminal)
cd frontend
pnpm run routes:watch  # In one terminal
pnpm run dev          # In another terminal or use concurrent
```

#### Run Tests:
```powershell
# Backend tests
cd backend
pnpm run test              # Unit tests
pnpm run test:e2e          # Integration tests
pnpm run test:cov          # Coverage report

# Frontend tests
cd frontend
pnpm run test              # Unit tests with Vitest
pnpm run test:ui           # Opens Vitest UI
pnpm run test:coverage     # Unit test coverage

# E2E tests with Playwright
pnpm run test:e2e          # Run all E2E tests headless
## Timeline Summary

| Phase | Duration | Tasks | Definition of Done | TDD Required |
|-------|----------|-------|--------------------|--------------
| 1 | Week 1 | Environment setup, Docker, Keycloak config, **GitHub Actions setup** | ✅ All services running locally<br>✅ Keycloak realm configured<br>✅ Test users created<br>✅ **GitHub Actions workflows created**<br>✅ **CI/CD pipeline running**<br>✅ Documentation updated | N/A |
| 2 | Week 1-2 | Database schema, migrations, entities (TDD) | ✅ **Tests written FIRST**<br>✅ Prisma schema complete<br>✅ Migrations applied<br>✅ Seed data loaded<br>✅ Unit tests for schema validation<br>✅ **TDD cycle documented**<br>✅ Prisma Studio accessible | ✅ Mandatory |
| 3 | Week 2 | Keycloak integration (TDD) | ✅ **Auth tests written first**<br>✅ Auth guards working<br>✅ Role-based access control tested<br>✅ Token refresh implemented<br>✅ Unit tests for auth services<br>✅ E2E tests for login/logout flows<br>✅ **GitHub Actions passing** | ✅ Mandatory |
| 4 | Week 3-4 | Backend API development (TDD) | ✅ **API tests written first**<br>✅ All CRUD endpoints implemented<br>✅ Spatial queries working<br>✅ API documentation (Swagger)<br>✅ Unit tests (>80% coverage)<br>✅ Integration tests for all endpoints<br>✅ **GitHub Actions passing**<br>✅ **Container builds successful** | ✅ Mandatory |
| 5 | Week 5-7 | Frontend development (TDD) | ✅ **Component tests written first**<br>✅ All pages implemented<br>✅ Map integration complete<br>✅ Forms validated<br>✅ Unit tests for components<br>✅ E2E tests for user journeys<br>✅ Accessibility tests passing<br>✅ **GitHub Actions passing**<br>✅ Responsive design verified | ✅ Mandatory |
| 6 | Week 8 | Testing & CI/CD refinement | ✅ Unit test coverage >80%<br>✅ All integration tests passing<br>✅ E2E tests in CI passing<br>✅ **Playwright running in containers**<br>✅ Accessibility tests passing<br>✅ Performance tests completed<br>✅ Security scan passing<br>✅ **Full CI/CD pipeline optimized** | ✅ Continuous |
| 7 | Week 9 | Deployment, documentation | ✅ Production environment configured<br>✅ **CI/CD deploys to staging**<br>✅ All tests passing in CI<br>✅ User documentation complete<br>✅ Training materials created<br>✅ **Production deployment via GitHub Actions**<br>✅ Monitoring setup | N/A |

# Apply migrations in production
npx prisma migrate deploy

# Generate Prisma Client after schema changes
npx prisma generate

# Open Prisma Studio (Database GUI)
npx prisma studio

# Reset database (development only - WARNING: deletes all data)
npx prisma migrate reset

# Format Prisma schema
npx prisma format

# Validate Prisma schema
npx prisma validate

# Pull schema from existing database
npx prisma db pull

# Push schema without creating migrations (dev only)
### Testing Requirements (TDD Mandatory)
- ✅ **TDD enforced: Tests written BEFORE implementation**
- ✅ Unit test coverage > 80% for business logic
- ✅ Integration test coverage for all API endpoints
- ✅ E2E tests cover all critical user journeys:
  - ✅ User authentication flow
  - ✅ Protected area CRUD operations
  - ✅ Map interaction and navigation
  - ✅ Search and filtering
  - ✅ Admin dashboard statistics
- ✅ Accessibility tests pass with zero violations
- ✅ Cross-browser testing (Chrome, Firefox, Safari)
- ✅ Mobile responsive testing (iOS Safari, Chrome Android)
### DevOps & Quality
- ✅ **GitHub Actions CI/CD pipeline** runs all tests automatically
- ✅ **Docker images built and tested** in CI
- ✅ **Playwright E2E tests run in containers**
- ✅ **Branch protection enforces passing tests**
- ✅ **TDD workflow enforced in PR checks**
- ✅ Code linting and formatting enforced
- ✅ Security scanning with Trivy
- ✅ Coverage reports uploaded to Codecov
- ✅ No console errors or warnings in production
- ✅ Security headers configured
- ✅ Environment variables properly managed

| Phase | Duration | Tasks | Definition of Done |
|-------|----------|-------|--------------------|
| 1 | Week 1 | Environment setup, Docker, Keycloak config | ✅ All services running locally<br>✅ Keycloak realm configured<br>✅ Test users created<br>✅ Documentation updated |
| 2 | Week 1-2 | Database schema, migrations, entities | ✅ Prisma schema complete<br>✅ Migrations applied<br>✅ Seed data loaded<br>✅ Unit tests for schema validation<br>✅ Prisma Studio accessible |
| 3 | Week 2 | Keycloak integration (backend + frontend) | ✅ Auth guards working<br>✅ Role-based access control tested<br>✅ Token refresh implemented<br>✅ Unit tests for auth services<br>✅ E2E tests for login/logout flows |
| 4 | Week 3-4 | Backend API development (CRUD, spatial queries) | ✅ All CRUD endpoints implemented<br>✅ Spatial queries working<br>✅ API documentation (Swagger)<br>✅ Unit tests (>80% coverage)<br>✅ Integration tests for all endpoints<br>✅ E2E tests for critical API flows |
| 5 | Week 5-7 | Frontend development (React, MapLibre, forms) | ✅ All pages implemented<br>✅ Map integration complete<br>✅ Forms validated<br>✅ Unit tests for components<br>✅ E2E tests for user journeys<br>✅ Accessibility tests passing<br>✅ Responsive design verified |
| 6 | Week 8 | Testing (unit, integration, E2E) | ✅ Unit test coverage >80%<br>✅ All integration tests passing<br>✅ E2E tests for critical paths<br>✅ Accessibility tests passing<br>✅ Performance tests completed<br>✅ Security audit done |
| 7 | Week 9 | Deployment, documentation, training | ✅ Production environment configured<br>✅ CI/CD pipeline setup<br>✅ All tests passing in CI<br>✅ User documentation complete<br>✅ Training materials created<br>✅ Production deployment successful |

---

## Success Criteria

### Functional Requirements
- ✅ Admins can login via Keycloak
- ✅ Admins can create, read, update, delete protected areas
- ✅ Map displays all protected areas with correct geometries
- ✅ Drawing tools work for creating/editing polygons
- ✅ All modification endpoints require `admin` role
- ✅ Spatial queries return correct results
- ✅ Area calculations are accurate
- ✅ Search and filtering work correctly
- ✅ Pagination works on large datasets

### Non-Functional Requirements
- ✅ **API response time < 200ms (p95) - MANDATORY (enforced via CI/CD gate)**
  - List queries: < 100ms
  - Single feature: < 50ms
  - Spatial operations: < 150ms
  - Database query time: < 50ms
- ✅ Frontend is responsive on desktop, tablet, and mobile
- ✅ Application is accessible (WCAG 2.1 Level AA)
- ✅ API documentation is complete (Swagger)
- ✅ Page load time < 3 seconds
- ✅ Map renders smoothly at 60 FPS
- ✅ Performance monitoring with CI/CD enforcement (fail deployment if targets not met)

### Testing Requirements
- ✅ Unit test coverage > 80% for business logic
- ✅ Integration test coverage for all API endpoints
- ✅ E2E tests cover all critical user journeys:
  - ✅ User authentication flow
  - ✅ Protected area CRUD operations
  - ✅ Map interaction and navigation
  - ✅ Search and filtering
  - ✅ Admin dashboard statistics
### Week 1: Foundation + CI/CD
1. **Day 1:** Set up development environment and initialize projects
   - DoD: All services running, repositories initialized, **GitHub repo created**
2. **Day 2:** **Setup GitHub Actions CI/CD pipeline**
   - DoD: **Workflows created, lint job running, branch protection configured**
3. **Day 3:** Configure Keycloak realm and create test users
   - DoD: Authentication working, test users can login, **CI pipeline includes Keycloak**
4. **Day 4:** Create database schema with TDD
   - DoD: **Schema tests written first**, Database schema applied, Prisma Studio accessible, **tests passing in CI**
5. **Day 5:** Implement Keycloak integration with TDD
### Week 2: Backend Foundation (TDD + OGC Compliance)
6. **Week 2:** Complete backend API with OGC API compliance (TDD)
   - DoD: **Tests written first for all endpoints**, **OGC API - Features endpoints implemented**, All endpoints implemented, OpenAPI 3.0 docs complete, **OGC conformance tests passing**, integration tests passing, **CI running backend tests**
---

## Next Steps

### Week 1: Foundation
1. **Day 1:** Set up development environment and initialize projects
   - DoD: All services running, repositories initialized
### Week 3-4: Backend Features (TDD)
7. **Week 3-4:** Build backend API features (TDD)
   - DoD: **TDD for all business logic**, CRUD operations complete, spatial queries working, unit tests >80% coverage, **Docker images building in CI**, E2E API tests passing
   - DoD: Database schema applied, Prisma Studio accessible
### Week 5-7: Frontend Development (TDD)
8. **Week 5-7:** Build frontend with MapLibre integration (TDD)
   - DoD: **Component tests written first**, All pages complete, map working, **Frontend Docker image building**, **Playwright tests in CI**, E2E user journey tests passing, accessibility tests passing
### Week 2: Backend Foundation
### Week 8: Comprehensive Testing & CI/CD Optimization
9. **Week 8:** Full testing sprint and CI/CD refinement
   - DoD: All test suites passing, coverage targets met, **E2E tests running in containerized environment**, **Full CI/CD pipeline optimized**, **Security scanning passing**, **All tests green in GitHub Actions**
### Week 3-4: Backend Features
6. **Week 3-4:** Build backend API features
   - DoD: CRUD operations complete, spatial queries working, unit tests >80% coverage, E2E API tests passing

### Week 9: Deployment & Documentation
10. **Week 9:** Production deployment via GitHub Actions
   - DoD: **GitHub Actions deploys to staging automatically**, all tests passing in pipeline, **Smoke tests in production**, production deployment successful via CI/CDsts passing



---

## Additional Resources

### Documentation Links

**Backend:**
- **Node.js 24:** https://nodejs.org/docs/latest-v24.x/api/
- **NestJS:** https://docs.nestjs.com/
- **Prisma 6:** https://www.prisma.io/docs/
- **Keycloak 26.0:** https://www.keycloak.org/docs/26.0/
- **PostgreSQL 18:** https://www.postgresql.org/docs/18/
- **PostGIS 3.5:** https://postgis.net/documentation/

**Frontend:**
- **React 19:** https://react.dev/blog/2024/12/05/react-19
- **Vite 7:** https://vite.dev/
- **MapLibre GL JS 5:** https://maplibre.org/maplibre-gl-js/docs/
- **TanStack Router:** https://tanstack.com/router/latest
- **TanStack Query:** https://tanstack.com/query/latest
- **TanStack Table:** https://tanstack.com/table/latest
- **TanStack Form:** https://tanstack.com/form/latest
- **React Bootstrap:** https://react-bootstrap.github.io/
- **Bootstrap 5:** https://getbootstrap.com/docs/5.3/
- **React Icons:** https://react-icons.github.io/react-icons/

**Testing:**
- **Vitest:** https://vitest.dev/
- **Playwright:** https://playwright.dev/
- **Testing Library:** https://testing-library.com/docs/react-testing-library/intro/
**DevOps & CI/CD:**
- **pnpm:** https://pnpm.io/
- **Docker:** https://docs.docker.com/
- **Docker Compose:** https://docs.docker.com/compose/
- **GitHub Actions:** https://docs.github.com/en/actions
- **Trivy Security Scanner:** https://aquasecurity.github.io/trivy/
- **Codecov:** https://docs.codecov.com/
- **Docker:** https://docs.docker.com/
- **Docker Compose:** https://docs.docker.com/compose/

### Sample Data Sources
- Protected Planet: https://www.protectedplanet.net/
- Natural Earth: https://www.naturalearthdata.com/

---

## Key Upgrades Summary

### Technology Version Updates
- ✅ **PostgreSQL:** 14 → 18 (with PostGIS 3.5)
- ✅ **Node.js:** 18 → 24 LTS
- ✅ **React:** 18 → 19
- ✅ **Keycloak:** 22.0 → 26.0
- ✅ **Vite:** 4 → 7
- ✅ **MapLibre GL JS:** 3.x → 5.x
- ✅ **ORM:** TypeORM → Prisma 6

### Architecture Improvements
- ✅ **Package Manager:** npm → pnpm (faster, more efficient)
- ✅ **ORM:** TypeORM → Prisma (better DX, type safety, migrations)
- ✅ **Router:** React Router → TanStack Router (type-safe, file-based routing)
- ✅ **UI Components:** React Bootstrap 2.x (responsive, accessible, customizable)
- ✅ **Query Management:** Enhanced with queryOptions factory pattern
- ✅ **Health Checks:** Added comprehensive health checks in Docker Compose
- ✅ **Dev Tools:** TanStack Router Devtools + React Query Devtools + Prisma Studio

### New Features
- 🎯 **Prisma ORM:** Type-safe database queries, auto-generated types, visual database GUI
- 🎯 **Prisma Migrate:** Declarative database schema migrations
- 🎯 **Prisma Studio:** Visual database editor for development
- 🎯 **File-based routing:** TanStack Router with type-safe navigation
- 🎯 **Optimistic updates:** Better UX with instant feedback
- 🎯 **Suspense support:** useSuspenseQuery for better loading states
- 🎯 **Vite 7:** Enhanced performance with environment API improvements
- 🎯 **Bootstrap UI:** Responsive, mobile-first design with extensive component library
- 🎯 **React Icons:** Comprehensive icon library (Font Awesome, Material Icons, etc.)
- 🎯 **Improved Docker:** Health checks and service dependencies

### React 19 Features to Leverage
- **Actions:** Server-side data mutations with useActionState
- **Document Metadata:** Built-in <title>, <meta> support
- **Asset Loading:** Preload/prefetch resources
- **Enhanced Hooks:** use() for reading promises/context
- **Improved Error Handling:** Better error boundaries

### Prisma Advantages Over TypeORM
- ✅ **Type Safety:** Auto-generated, fully type-safe database client
- ✅ **Developer Experience:** Intuitive schema language, excellent VS Code extension
- ✅ **Migrations:** Simple, declarative migration workflow
- ✅ **Prisma Studio:** Visual database browser and editor
- ✅ **Performance:** Efficient query engine with connection pooling
- ✅ **Modern:** Active development, excellent documentation, growing ecosystem
- ✅ **PostGIS Support:** Raw SQL queries for spatial operations with type safety

### Vite 7 Improvements
- ✅ **Environment API:** Better environment variable handling
- ✅ **Performance:** Faster cold starts and HMR
- ✅ **Plugin API:** Enhanced plugin system
- ✅ **Build Optimization:** Improved tree-shaking and code splitting

### Bootstrap Advantages
- ✅ **Proven & Mature:** Industry-standard UI framework with 10+ years of development
- ✅ **Responsive Grid:** Mobile-first flexbox grid system
- ✅ **Comprehensive Components:** 50+ pre-built, customizable components
- ✅ **Accessibility:** WCAG compliant, keyboard navigation, ARIA attributes
### Playwright E2E Testing Benefits
- ✅ **Multi-Browser:** Test across Chromium, Firefox, and WebKit
- ✅ **Mobile Testing:** Built-in device emulation for mobile viewports
- ✅ **Auto-Wait:** Smart waiting for elements without explicit waits
- ✅ **Visual Debugging:** UI mode for test development and debugging
- ✅ **Screenshots & Videos:** Automatic capture on test failures
- ✅ **Trace Viewer:** Time-travel debugging with full context
- ✅ **Parallel Execution:** Fast test execution with full isolation
- ✅ **Component Testing:** Can test React components in isolation
- ✅ **API Testing:** Test backend APIs alongside UI tests
- ✅ **Accessibility Testing:** Integration with axe-core for a11y checks
- ✅ **CI Integration:** Runs seamlessly in GitHub Actions with containers

### TDD (Test-Driven Development) Benefits
- ✅ **Better Design:** Forces thinking about API design before implementation
- ✅ **Higher Coverage:** Tests written first ensure complete coverage
- ✅ **Faster Debugging:** Tests pinpoint issues immediately
- ✅ **Living Documentation:** Tests serve as usage examples
- ✅ **Confidence:** Refactoring is safe with comprehensive test suite
- ✅ **Quality Code:** TDD naturally leads to cleaner, more modular code

### GitHub Actions CI/CD Benefits
- ✅ **Automated Testing:** All tests run automatically on every push/PR
- ✅ **Container Building:** Docker images built and tested in CI
- ✅ **E2E in Containers:** Full application tested in containerized environment
- ✅ **Security Scanning:** Trivy scans for vulnerabilities automatically
- ✅ **Branch Protection:** Prevents merging without passing tests
- ✅ **Coverage Tracking:** Codecov integration for coverage monitoring
- ✅ **Fast Feedback:** Developers know immediately if tests fail
- ✅ **Consistent Environment:** Same environment for all developers and CI

### OGC API Standards Compliance Benefits
- ✅ **Interoperability:** Works with QGIS, ArcGIS Pro, GeoServer, MapServer
- ✅ **Industry Standard:** OGC standards are globally recognized and proven
- ✅ **Future-Proof:** Modern replacement for legacy WFS/WMS services
- ✅ **Developer-Friendly:** RESTful APIs with JSON/GeoJSON responses
- ✅ **Self-Documenting:** OpenAPI 3.0 specification included
- ✅ **Ecosystem Integration:** Compatible with GDAL, OpenLayers, Leaflet, MapLibre
- ✅ **Government & Enterprise Ready:** Used by USGS, NASA, Esri, Mapbox
- ✅ **Standardized Queries:** bbox, datetime, limit, CRS parameters
- ✅ **Multiple Output Formats:** GeoJSON, JSON, HTML support
- ✅ **Conformance Testing:** Clear conformance classes and test suites

---

**Plan Status:** Ready for Implementation with TDD, Full CI/CD, and OGC Compliance  
**Last Updated:** October 19, 2025  
**Technology Stack:** PostgreSQL 18, Node.js 24, React 19, Keycloak 26.0, Prisma 6, Vite 7, TanStack Suite, React Bootstrap 2, Playwright (latest)  
**Development Approach:** Test-Driven Development (TDD) - MANDATORY  
**API Standard:** OGC API - Features (Part 1: Core, Part 2: CRS) - COMPLIANT  
**CI/CD:** GitHub Actions with Docker containers and Playwright E2E testing
---

**Plan Status:** Ready for Implementation with Comprehensive Testing Strategy  
**Last Updated:** October 19, 2025  
**Technology Stack:** PostgreSQL 18, Node.js 24, React 19, Keycloak 26.0, Prisma 6, Vite 7, TanStack Suite, React Bootstrap 2, Playwright (latest)
