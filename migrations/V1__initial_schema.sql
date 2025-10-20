-- V1__initial_schema.sql
-- Flyway migration: Initial database schema with PostGIS support
-- Schema: protected_lands (app-specific, not public)

-- Create application schema
CREATE SCHEMA IF NOT EXISTS protected_lands;

-- Set search path for this migration
SET search_path TO protected_lands, public;

-- CreateEnum
CREATE TYPE protected_lands.user_role AS ENUM ('ADMIN', 'VIEWER');

-- CreateEnum
CREATE TYPE protected_lands.protection_type AS ENUM ('NATIONAL_PARK', 'WILDLIFE_SANCTUARY', 'MARINE_RESERVE', 'NATURE_RESERVE', 'CONSERVATION_AREA', 'PROTECTED_LANDSCAPE', 'HABITAT_SPECIES_MANAGEMENT');

-- CreateEnum
CREATE TYPE protected_lands.protection_status AS ENUM ('ACTIVE', 'PROPOSED', 'DECOMMISSIONED');

-- CreateTable: users (stores only Keycloak user ID reference)
CREATE TABLE protected_lands.users (
    id TEXT NOT NULL PRIMARY KEY,  -- Keycloak user ID
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE protected_lands.users IS 'User references from Keycloak. All user data (email, name, roles) stored in Keycloak.';
COMMENT ON COLUMN protected_lands.users.id IS 'Keycloak user UUID';

-- CreateTable: protected_areas
CREATE TABLE protected_lands.protected_areas (
    id TEXT NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    protection_type protected_lands.protection_type NOT NULL,
    protection_status protected_lands.protection_status NOT NULL DEFAULT 'ACTIVE',
    geometry geometry(MULTIPOLYGON, 4326) NOT NULL,
    area_sq_km DECIMAL(10,2),
    established_date DATE,
    managing_authority VARCHAR(255),
    legal_reference VARCHAR(255),
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT,
    updated_by TEXT,
    
    CONSTRAINT protected_areas_created_by_fkey FOREIGN KEY (created_by) 
        REFERENCES protected_lands.users(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT protected_areas_updated_by_fkey FOREIGN KEY (updated_by) 
        REFERENCES protected_lands.users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable: activity_log
CREATE TABLE protected_lands.activity_log (
    id TEXT NOT NULL PRIMARY KEY,
    user_id TEXT,
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id TEXT,
    details JSONB,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT activity_log_user_id_fkey FOREIGN KEY (user_id) 
        REFERENCES protected_lands.users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex: users
CREATE INDEX users_id_idx ON protected_lands.users(id);

-- CreateIndex: protected_areas
CREATE INDEX protected_areas_name_idx ON protected_lands.protected_areas(name);
CREATE INDEX protected_areas_protection_type_idx ON protected_lands.protected_areas(protection_type);
CREATE INDEX protected_areas_protection_status_idx ON protected_lands.protected_areas(protection_status);

-- CreateIndex: activity_log
CREATE INDEX activity_log_user_id_idx ON protected_lands.activity_log(user_id);
CREATE INDEX activity_log_created_at_idx ON protected_lands.activity_log(created_at);

-- Create GIST spatial index for geometry (CRITICAL for <200ms p95 performance)
CREATE INDEX idx_protected_areas_geometry ON protected_lands.protected_areas USING GIST(geometry);

-- Create trigger function to auto-calculate area_sq_km from geometry
CREATE OR REPLACE FUNCTION protected_lands.update_area()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate area in square kilometers from geography
  -- Converts geometry to geography for accurate area calculation
  -- Uses public.geography cast since PostGIS types are in public schema
  NEW.area_sq_km := public.ST_Area(NEW.geometry::public.geography) / 1000000;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-calculate area on INSERT or UPDATE
CREATE TRIGGER trg_update_area
  BEFORE INSERT OR UPDATE OF geometry ON protected_lands.protected_areas
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_area();

-- Create trigger function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION protected_lands.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at on all tables
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON protected_lands.users
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_updated_at();

CREATE TRIGGER trg_protected_areas_updated_at
  BEFORE UPDATE ON protected_lands.protected_areas
  FOR EACH ROW
  EXECUTE FUNCTION protected_lands.update_updated_at();
