-- V2__seed_data.sql
-- Flyway migration: Seed sample protected areas with realistic data
-- Architecture: Only Keycloak user IDs (no email/password/roles)
-- All PostGIS functions qualified with public schema prefix

SET search_path TO protected_lands, public;

-- Insert sample users (references to Keycloak UUIDs only)
INSERT INTO protected_lands.users (id, created_at, updated_at) VALUES
('11111111-1111-1111-1111-111111111111', NOW(), NOW()),  -- Admin user
('22222222-2222-2222-2222-222222222222', NOW(), NOW()),  -- Viewer user
('33333333-3333-3333-3333-333333333333', NOW(), NOW())   -- Another admin
ON CONFLICT (id) DO NOTHING;

-- Insert sample protected areas with realistic geometries
-- Format: MULTIPOLYGON with exterior ring and optional interior rings (for holes)
INSERT INTO protected_lands.protected_areas (
  id, name, description, protection_type, protection_status, geometry, 
  established_date, managing_authority, legal_reference, created_by, updated_by
) VALUES
(
  'pa-001',
  'Yellowstone National Park',
  'The world''s first national park, spanning Wyoming, Montana, and Idaho',
  'NATIONAL_PARK'::protection_type,
  'ACTIVE'::protection_status,
  public.ST_GeomFromText(
    'MULTIPOLYGON((
      (-111.5 44.4, -111.5 45.1, -109.8 45.1, -109.8 44.4, -111.5 44.4)
    ))',
    4326
  )::geometry,
  '1872-03-01'::date,
  'National Park Service',
  'Yellowstone Park Act of 1872',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111'
),
(
  'pa-002',
  'Great Barrier Reef Marine Park',
  'World''s largest coral reef system off the coast of Queensland, Australia',
  'MARINE_RESERVE'::protection_type,
  'ACTIVE'::protection_status,
  public.ST_GeomFromText(
    'MULTIPOLYGON((
      (145.5 -10.5, 145.5 -24.8, 154.1 -24.8, 154.1 -10.5, 145.5 -10.5)
    ))',
    4326
  )::geometry,
  '1975-06-01'::date,
  'Great Barrier Reef Marine Park Authority',
  'Great Barrier Reef Marine Park Act 1975',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111'
),
(
  'pa-003',
  'Serengeti Wildlife Sanctuary',
  'Major wildlife refuge in Tanzania hosting the great migration',
  'WILDLIFE_SANCTUARY'::protection_type,
  'ACTIVE'::protection_status,
  public.ST_GeomFromText(
    'MULTIPOLYGON((
      (34.5 -2.0, 34.5 -3.5, 35.5 -3.5, 35.5 -2.0, 34.5 -2.0)
    ))',
    4326
  )::geometry,
  '1951-01-01'::date,
  'Tanzania National Parks',
  'Wildlife Protection Act of 1951',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111'
),
(
  'pa-004',
  'Amazon Rainforest Reserve',
  'Critical tropical rainforest ecosystem spanning multiple countries',
  'NATURE_RESERVE'::protection_type,
  'PROPOSED'::protection_status,
  public.ST_GeomFromText(
    'MULTIPOLYGON((
      (-75.0 -3.0, -75.0 -5.5, -70.0 -5.5, -70.0 -3.0, -75.0 -3.0)
    ))',
    4326
  )::geometry,
  NULL,
  'International Amazon Cooperation Treaty',
  'Proposed COICA Framework',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111'
),
(
  'pa-005',
  'Galápagos Marine Conservation Area',
  'Unique marine ecosystem with endemic species',
  'MARINE_RESERVE'::protection_type,
  'ACTIVE'::protection_status,
  public.ST_GeomFromText(
    'MULTIPOLYGON((
      (-92.0 0.5, -92.0 -1.5, -89.0 -1.5, -89.0 0.5, -92.0 0.5)
    ))',
    4326
  )::geometry,
  '1998-06-01'::date,
  'Ministry of Environment, Ecuador',
  'Galápagos Special Law 1998',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111'
)
ON CONFLICT (id) DO NOTHING;

-- Insert sample activity log entries
INSERT INTO protected_lands.activity_log (id, user_id, action, resource_type, resource_id, details, created_at) VALUES
(
  'al-001',
  '11111111-1111-1111-1111-111111111111',
  'CREATE',
  'ProtectedArea',
  'pa-001',
  '{"name": "Yellowstone National Park", "protection_type": "NATIONAL_PARK"}'::jsonb,
  NOW() - INTERVAL '5 days'
),
(
  'al-002',
  '11111111-1111-1111-1111-111111111111',
  'CREATE',
  'ProtectedArea',
  'pa-002',
  '{"name": "Great Barrier Reef Marine Park", "protection_type": "MARINE_RESERVE"}'::jsonb,
  NOW() - INTERVAL '4 days'
),
(
  'al-003',
  '11111111-1111-1111-1111-111111111111',
  'CREATE',
  'ProtectedArea',
  'pa-003',
  '{"name": "Serengeti Wildlife Sanctuary", "protection_type": "WILDLIFE_SANCTUARY"}'::jsonb,
  NOW() - INTERVAL '3 days'
),
(
  'al-004',
  '11111111-1111-1111-1111-111111111111',
  'CREATE',
  'ProtectedArea',
  'pa-004',
  '{"name": "Amazon Rainforest Reserve", "protection_type": "NATURE_RESERVE", "status": "PROPOSED"}'::jsonb,
  NOW() - INTERVAL '2 days'
),
(
  'al-005',
  '11111111-1111-1111-1111-111111111111',
  'CREATE',
  'ProtectedArea',
  'pa-005',
  '{"name": "Galápagos Marine Conservation Area", "protection_type": "MARINE_RESERVE"}'::jsonb,
  NOW() - INTERVAL '1 day'
)
ON CONFLICT (id) DO NOTHING;

-- Add comment documenting seed data
COMMENT ON TABLE protected_lands.users IS 'Updated: Keycloak user references added via V2__seed_data.sql';
COMMENT ON TABLE protected_lands.protected_areas IS 'Updated: Sample protected areas seeded via V2__seed_data.sql';
