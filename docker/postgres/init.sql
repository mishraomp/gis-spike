-- Initialize PostgreSQL with PostGIS and required extensions
-- This script runs automatically when the container starts for the first time

-- Create PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create UUID extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Keycloak database
CREATE DATABASE keycloak;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE protected_lands TO postgres;
GRANT ALL PRIVILEGES ON DATABASE keycloak TO postgres;

-- Verify PostGIS installation
SELECT PostGIS_Version();
