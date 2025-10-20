# Quickstart Guide: Protected Lands GIS Application

**Date**: 2025-10-19  
**Phase**: 1 - Design & Contracts  
**Audience**: Developers setting up the project for the first time

## Overview

This guide walks you through setting up the Protected Lands GIS Application development environment in **under 30 minutes**. By the end, you'll have a fully functional local environment with:

- ✅ PostgreSQL 18 + PostGIS 3.5 database
- ✅ Keycloak 26.0 authentication server
- ✅ NestJS backend API running on port 3000
- ✅ React frontend running on port 5173
- ✅ Sample data loaded and ready to use

---

## Prerequisites

### Required Software

| Tool | Version | Installation Link |
|------|---------|------------------|
| **Node.js** | 24 LTS | https://nodejs.org/ |
| **pnpm** | Latest | `npm install -g pnpm` |
| **Docker Desktop** | Latest | https://www.docker.com/products/docker-desktop/ |
| **Git** | Latest | https://git-scm.com/ |
| **VS Code** (recommended) | Latest | https://code.visualstudio.com/ |

### Verify Installations

```powershell
# Check versions
node --version    # Should be v24.x.x
pnpm --version    # Should be 9.x.x
docker --version  # Should be 27.x.x
git --version     # Should be 2.x.x
```

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "prisma.prisma",
    "ms-playwright.playwright",
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss"
  ]
}
```

---

## 🚀 Quick Setup (Automated)

### Step 1: Clone Repository

```powershell
git clone https://github.com/your-org/protected-lands-gis.git
cd protected-lands-gis
```

### Step 2: Run Setup Script

```powershell
# Run automated setup (creates .env files, starts Docker, installs dependencies)
.\scripts\setup.ps1
```

This script will:
1. ✅ Copy `.env.example` to `.env` in backend and frontend
2. ✅ Start PostgreSQL + PostGIS + Keycloak in Docker
3. ✅ Wait for services to be ready
4. ✅ Install backend dependencies
5. ✅ Install frontend dependencies
6. ✅ Run database migrations
7. ✅ Seed sample data
8. ✅ Configure Keycloak realm

**Expected Output**:
```
✓ Environment files created
✓ Docker services started
✓ Dependencies installed
✓ Database migrated
✓ Sample data seeded
✓ Keycloak configured

🎉 Setup complete! Run 'pnpm run dev' to start development servers.
```

### Step 3: Start Development Servers

```powershell
# Start both backend and frontend in parallel
pnpm run dev
```

**Services will be available at**:
- 🌐 **Frontend**: http://localhost:5173
- 🔌 **Backend API**: http://localhost:3000
- 📚 **API Docs (Swagger)**: http://localhost:3000/api
- 🔐 **Keycloak Admin**: http://localhost:8080 (admin/admin)
- 🗄️ **Prisma Studio**: http://localhost:5555 (run `pnpm run prisma:studio` in backend)

---

## 🔧 Manual Setup (Step-by-Step)

If the automated script fails or you prefer manual setup:

### Step 1: Clone and Navigate

```powershell
git clone https://github.com/your-org/protected-lands-gis.git
cd protected-lands-gis
```

### Step 2: Setup Environment Variables

#### Backend Environment

```powershell
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/protected_lands?schema=public"

# Keycloak
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=protected-lands
KEYCLOAK_CLIENT_ID=protected-lands-api
KEYCLOAK_CLIENT_SECRET=your-client-secret

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=24h

# Application
PORT=3000
NODE_ENV=development
```

#### Frontend Environment

```powershell
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=protected-lands
VITE_KEYCLOAK_CLIENT_ID=protected-lands-frontend
```

### Step 3: Start Docker Services

```powershell
cd ..
docker-compose -f docker/docker-compose.yml up -d
```

**Wait for services** (30-60 seconds):
```powershell
# Check service health
docker ps
```

Expected output:
```
CONTAINER ID   IMAGE                    STATUS
abc123         postgres:18-alpine       Up 30 seconds (healthy)
def456         postgis/postgis:18-3.5   Up 30 seconds (healthy)
ghi789         quay.io/keycloak/keycloak:26.0.0   Up 30 seconds
```

### Step 4: Install Backend Dependencies

```powershell
cd backend
pnpm install
```

### Step 5: Run Database Migrations

```powershell
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed sample data
npx prisma db seed
```

Expected output:
```
✓ Prisma Client generated
✓ Migration applied
✓ Seed data created: 1 admin user, 5 protected areas
```

### Step 6: Configure Keycloak

1. Open http://localhost:8080
2. Login with `admin` / `admin`
3. Create realm: `protected-lands`
4. Create roles: `admin`, `viewer`
5. Create clients:
   - `protected-lands-api` (confidential)
   - `protected-lands-frontend` (public)
6. Create test user:
   - Email: admin@example.com
   - Password: Admin123!@#
   - Role: admin

### Step 7: Install Frontend Dependencies

```powershell
cd ../frontend
pnpm install
```

### Step 8: Start Development Servers

#### Terminal 1: Backend
```powershell
cd backend
pnpm run start:dev
```

#### Terminal 2: Frontend
```powershell
cd frontend
pnpm run dev
```

---

## 🧪 Verify Setup

### 1. Check Backend Health

```powershell
curl http://localhost:3000/
```

Expected response:
```json
{
  "title": "Protected Lands GIS API",
  "links": [...]
}
```

### 2. Check Database Connection

```powershell
cd backend
npx prisma studio
```

- Opens Prisma Studio at http://localhost:5555
- Verify `protected_areas` table has 5 sample records
- Verify `users` table has 1 admin user

### 3. Check Frontend

1. Open http://localhost:5173
2. Map should load with OpenStreetMap tiles
3. Click "Login" button
4. Login with admin@example.com / Admin123!@#
5. Verify admin buttons appear (Add Area, Dashboard)

### 4. Check API Documentation

Open http://localhost:3000/api
- Swagger UI should display all endpoints
- Try "GET /collections/protected-areas/items"
- Should return GeoJSON FeatureCollection

### 5. Run Tests

```powershell
# Backend tests
cd backend
pnpm test

# Frontend tests
cd ../frontend
pnpm test

# E2E tests
pnpm test:e2e
```

---

## 📁 Project Structure

```
protected-lands-gis/
├── backend/               # NestJS backend
│   ├── src/
│   │   ├── main.ts        # Entry point
│   │   ├── app.module.ts  # Root module
│   │   ├── auth/          # Authentication
│   │   ├── protected-areas/  # Protected areas module
│   │   ├── ogc/           # OGC API compliance
│   │   └── database/      # Prisma setup
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.ts        # Seed data
│   ├── test/              # E2E tests
│   └── package.json
├── frontend/              # React frontend
│   ├── src/
│   │   ├── main.tsx       # Entry point
│   │   ├── App.tsx        # Root component
│   │   ├── routes/        # TanStack Router routes
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   └── services/      # API services
│   ├── e2e/               # Playwright tests
│   └── package.json
├── docker/
│   ├── docker-compose.yml # PostgreSQL, PostGIS, Keycloak
│   └── postgres/init.sql  # Database initialization
├── .github/
│   └── workflows/         # CI/CD pipelines
└── .specify/              # Documentation
    ├── specs/
    ├── plans/
    └── tasks.md
```

---

## 🛠️ Common Commands

### Backend

```powershell
cd backend

# Development
pnpm run start:dev          # Start dev server with hot reload
pnpm run build              # Build for production
pnpm run start:prod         # Start production server

# Database
npx prisma studio           # Open Prisma Studio
npx prisma migrate dev      # Create new migration
npx prisma db seed          # Seed database
npx prisma generate         # Regenerate Prisma Client

# Testing
pnpm test                   # Run unit tests
pnpm test:watch             # Run tests in watch mode
pnpm test:cov               # Run tests with coverage
pnpm test:e2e               # Run E2E tests

# Linting & Formatting
pnpm run lint               # Run ESLint
pnpm run format             # Run Prettier
```

### Frontend

```powershell
cd frontend

# Development
pnpm run dev                # Start dev server
pnpm run build              # Build for production
pnpm run preview            # Preview production build

# Routing
pnpm run routes:generate    # Generate route tree

# Testing
pnpm test                   # Run unit tests
pnpm test:watch             # Run tests in watch mode
pnpm test:ui                # Open Vitest UI
pnpm test:e2e               # Run Playwright E2E tests
pnpm test:e2e:ui            # Open Playwright UI

# Linting & Formatting
pnpm run lint               # Run ESLint
pnpm run format             # Run Prettier
```

### Docker

```powershell
# Start services
docker-compose -f docker/docker-compose.yml up -d

# Stop services
docker-compose -f docker/docker-compose.yml down

# View logs
docker-compose -f docker/docker-compose.yml logs -f

# Restart services
docker-compose -f docker/docker-compose.yml restart

# Remove volumes (clean slate)
docker-compose -f docker/docker-compose.yml down -v
```

---

## 🐛 Troubleshooting

### Issue: Docker services won't start

**Solution**:
```powershell
# Stop all containers
docker-compose -f docker/docker-compose.yml down -v

# Remove volumes
docker volume prune

# Restart Docker Desktop

# Start services again
docker-compose -f docker/docker-compose.yml up -d
```

### Issue: Prisma migration fails

**Error**: `P1001: Can't reach database server`

**Solution**:
```powershell
# Check PostgreSQL is running
docker ps | grep postgres

# Check DATABASE_URL in .env
cat backend/.env | grep DATABASE_URL

# Reset database
docker-compose -f docker/docker-compose.yml down -v
docker-compose -f docker/docker-compose.yml up -d
```

### Issue: Frontend can't connect to backend

**Error**: `Network Error` or `CORS error`

**Solution**:
1. Verify backend is running: http://localhost:3000
2. Check VITE_API_URL in frontend/.env
3. Check CORS configuration in backend/src/main.ts
4. Restart both servers

### Issue: Keycloak authentication fails

**Error**: `401 Unauthorized` or `Invalid token`

**Solution**:
1. Verify Keycloak is running: http://localhost:8080
2. Check realm name: `protected-lands`
3. Verify client IDs in .env files
4. Check user roles in Keycloak admin console
5. Try logging out and back in

### Issue: Map doesn't load

**Error**: Blank map or tile errors

**Solution**:
1. Check browser console for errors
2. Verify MapLibre GL JS loaded correctly
3. Check network tab for tile requests
4. Try a different base map URL
5. Clear browser cache

### Issue: Tests fail

**Error**: Various test failures

**Solution**:
```powershell
# Backend
cd backend
pnpm run test:clearCache
pnpm test

# Frontend
cd frontend
rm -rf node_modules/.vite
pnpm test

# E2E
npx playwright install
pnpm test:e2e
```

---

## 📚 Next Steps

### For Developers

1. **Read Implementation Plan**: `.specify/plans/implementation-plan.md`
2. **Review Tasks**: `.specify/plans/tasks.md`
3. **Understand Data Model**: `specs/main/data-model.md`
4. **Explore API Contracts**: `specs/main/contracts/openapi.yaml`
5. **Follow TDD Workflow**: Write tests first, then implementation

### For Contributors

1. **Read Contributing Guide**: `CONTRIBUTING.md` (to be created)
2. **Check Issue Tracker**: GitHub Issues
3. **Review PR Process**: `.github/PULL_REQUEST_TEMPLATE.md` (to be created)
4. **Join Discussion**: GitHub Discussions

### For Admins

1. **Configure Keycloak**: Set up prod realm, users, roles
2. **Setup CI/CD**: Configure GitHub Actions secrets
3. **Deploy to Staging**: Follow deployment guide
4. **Monitor Performance**: Set up APM tools

---

## 🔐 Default Credentials

### Keycloak Admin Console

- **URL**: http://localhost:8080
- **Username**: admin
- **Password**: admin

### Test User (Application)

- **Email**: admin@example.com
- **Password**: Admin123!@#
- **Role**: ADMIN

### Database

- **Host**: localhost
- **Port**: 5432
- **Database**: protected_lands
- **Username**: postgres
- **Password**: postgres

**⚠️ IMPORTANT**: Change all default credentials in production!

---

## 📊 Performance Expectations

### Development Environment

- Backend startup: ~5 seconds
- Frontend hot reload: <1 second
- Database query (spatial): <100ms
- Map tile load: <500ms
- Test suite (backend): ~10 seconds
- Test suite (frontend): ~5 seconds
- E2E test suite: ~30 seconds

### Production Targets

- API response time: <200ms (p95)
- Map load time: <2 seconds
- First Contentful Paint: <1.8s
- Time to Interactive: <3.8s
- Test coverage: >80%

---

## 🆘 Getting Help

### Resources

- **Documentation**: `.specify/` directory
- **API Docs**: http://localhost:3000/api
- **Issue Tracker**: GitHub Issues
- **Discussions**: GitHub Discussions

### Contact

- **Email**: support@example.com
- **Slack**: #gis-project (if applicable)

---

## ✅ Setup Checklist

Copy this checklist to track your setup progress:

```
Setup Tasks:
□ Install Node.js 24 LTS
□ Install pnpm globally
□ Install Docker Desktop
□ Clone repository
□ Create backend .env file
□ Create frontend .env file
□ Start Docker services
□ Install backend dependencies
□ Run database migrations
□ Seed sample data
□ Configure Keycloak realm
□ Install frontend dependencies
□ Start backend dev server
□ Start frontend dev server
□ Verify backend health endpoint
□ Verify Prisma Studio works
□ Verify frontend loads
□ Verify login works
□ Run backend tests
□ Run frontend tests
□ Run E2E tests
□ Review documentation

Verification:
□ Backend running on port 3000
□ Frontend running on port 5173
□ PostgreSQL healthy
□ Keycloak healthy
□ Can login as admin@example.com
□ Map displays sample protected areas
□ Swagger UI accessible
□ All tests passing
```

---

**Happy Coding! 🚀**

If you encounter issues not covered here, please create a GitHub issue with:
- Your OS and version
- Node.js version
- Error messages
- Steps to reproduce
