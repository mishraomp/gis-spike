-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('ADMIN', 'VIEWER');

-- CreateEnum
CREATE TYPE "protection_type" AS ENUM ('NATIONAL_PARK', 'WILDLIFE_SANCTUARY', 'MARINE_RESERVE', 'NATURE_RESERVE', 'CONSERVATION_AREA', 'PROTECTED_LANDSCAPE', 'HABITAT_SPECIES_MANAGEMENT');

-- CreateEnum
CREATE TYPE "protection_status" AS ENUM ('ACTIVE', 'PROPOSED', 'DECOMMISSIONED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(255),
    "role" "user_role" NOT NULL DEFAULT 'VIEWER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "protected_areas" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "protection_type" "protection_type" NOT NULL,
    "protection_status" "protection_status" NOT NULL DEFAULT 'ACTIVE',
    "geometry" geometry(MULTIPOLYGON, 4326) NOT NULL,
    "area_sq_km" DECIMAL(10,2),
    "established_date" DATE,
    "managing_authority" VARCHAR(255),
    "legal_reference" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,
    "updated_by" TEXT,

    CONSTRAINT "protected_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_log" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action" VARCHAR(50) NOT NULL,
    "resource_type" VARCHAR(50) NOT NULL,
    "resource_id" TEXT,
    "details" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "protected_areas_name_idx" ON "protected_areas"("name");

-- CreateIndex
CREATE INDEX "protected_areas_protection_type_idx" ON "protected_areas"("protection_type");

-- CreateIndex
CREATE INDEX "protected_areas_protection_status_idx" ON "protected_areas"("protection_status");

-- CreateIndex
CREATE INDEX "activity_log_user_id_idx" ON "activity_log"("user_id");

-- CreateIndex
CREATE INDEX "activity_log_created_at_idx" ON "activity_log"("created_at");

-- Create GIST spatial index for geometry (CRITICAL for performance)
CREATE INDEX "idx_protected_areas_geometry" ON "protected_areas" USING GIST("geometry");

-- Create trigger function to auto-calculate area_sq_km
CREATE OR REPLACE FUNCTION update_area()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate area in square kilometers from geography
  NEW.area_sq_km := ST_Area(NEW.geometry::geography) / 1000000;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-calculate area on INSERT or UPDATE
CREATE TRIGGER trg_update_area
  BEFORE INSERT OR UPDATE OF geometry ON "protected_areas"
  FOR EACH ROW
  EXECUTE FUNCTION update_area();

-- AddForeignKey
ALTER TABLE "protected_areas" ADD CONSTRAINT "protected_areas_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "protected_areas" ADD CONSTRAINT "protected_areas_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
