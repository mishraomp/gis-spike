import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { GetFeaturesDto } from './dto/get-features.dto';
import type { FeatureCollection, Geometry } from 'geojson';

/**
 * Extended GeoJSON FeatureCollection with OGC API metadata
 */
export interface OGCFeatureCollection extends FeatureCollection {
  numberMatched?: number;
  numberReturned?: number;
  timeStamp?: string;
}

/**
 * Service for managing protected areas
 * Uses raw SQL with PostGIS for spatial operations
 */
@Injectable()
export class ProtectedAreasService {
  constructor(private prisma: PrismaService) {}

  /**
   * Find all protected areas and return as GeoJSON FeatureCollection
   * Implements OGC API - Features Part 1: Core
   *
   * @param dto Query parameters (bbox, limit, offset, filters)
   * @returns GeoJSON FeatureCollection with OGC API metadata
   */
  async findAll(dto: GetFeaturesDto): Promise<OGCFeatureCollection> {
    const {
      bbox,
      limit = 10,
      offset = 0,
      protectionType,
      protectionStatus,
    } = dto;

    // Build WHERE clause for filters
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    // Spatial filter (bbox)
    if (bbox) {
      const [minLon, minLat, maxLon, maxLat] = bbox.split(',').map(Number);
      conditions.push(
        `public.ST_Intersects(
          geometry,
          public.ST_MakeEnvelope($${paramIndex}, $${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3}, 4326)
        )`,
      );
      params.push(minLon, minLat, maxLon, maxLat);
      paramIndex += 4;
    }

    // Protection type filter
    if (protectionType) {
      conditions.push(`protection_type = $${paramIndex}`);
      params.push(protectionType);
      paramIndex++;
    }

    // Protection status filter
    if (protectionStatus) {
      conditions.push(`protection_status = $${paramIndex}`);
      params.push(protectionStatus);
      paramIndex++;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Query features with GeoJSON conversion
    const sql = `
      SELECT 
        id,
        public.ST_AsGeoJSON(geometry)::json as geometry,
        name,
        description,
        protection_type,
        protection_status,
        area_sq_km,
        established_date,
        managing_authority,
        legal_reference,
        created_at,
        updated_at
      FROM protected_lands.protected_areas
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);

    const features = await this.prisma.$queryRawUnsafe<
      Array<{
        id: string;
        geometry: Geometry;
        name: string;
        description: string | null;
        protection_type: string;
        protection_status: string;
        area_sq_km: number | null;
        established_date: Date | null;
        managing_authority: string | null;
        legal_reference: string | null;
        created_at: Date;
        updated_at: Date;
      }>
    >(sql, ...params);

    // Count total features matching query (for pagination metadata)
    const countSql = `
      SELECT COUNT(*) as count
      FROM protected_lands.protected_areas
      ${whereClause}
    `;

    const countResult = await this.prisma.$queryRawUnsafe<
      Array<{ count: bigint }>
    >(countSql, ...params.slice(0, params.length - 2));

    const totalCount = Number(countResult[0].count);

    // Transform to GeoJSON FeatureCollection with OGC API metadata
    const featureCollection: OGCFeatureCollection = {
      type: 'FeatureCollection',
      features: features.map((row) => ({
        type: 'Feature',
        id: row.id,
        geometry: row.geometry,
        properties: {
          name: row.name,
          description: row.description,
          protectionType: row.protection_type,
          protectionStatus: row.protection_status,
          areaSqKm: row.area_sq_km,
          establishedDate: row.established_date?.toISOString() ?? null,
          managingAuthority: row.managing_authority,
          legalReference: row.legal_reference,
          createdAt: row.created_at.toISOString(),
          updatedAt: row.updated_at.toISOString(),
        },
      })),
      numberMatched: totalCount,
      numberReturned: features.length,
      timeStamp: new Date().toISOString(),
    };

    return featureCollection;
  }
}
