import { IsOptional, IsInt, Min, Max, IsEnum, IsString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for GET /collections/protected-areas/items query parameters
 * Implements OGC API - Features Part 1: Core requirements
 */
export class GetFeaturesDto {
  /**
   * Bounding box filter: minLon,minLat,maxLon,maxLat
   * Example: -180,-90,180,90
   */
  @IsOptional()
  @IsString()
  bbox?: string;

  /**
   * Maximum number of features to return
   * Default: 10, Max: 10000
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  limit?: number = 10;

  /**
   * Offset for pagination
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;

  /**
   * Filter by protection type
   */
  @IsOptional()
  @IsEnum(
    [
      'NATIONAL_PARK',
      'WILDLIFE_REFUGE',
      'WILDERNESS_AREA',
      'MARINE_PROTECTED_AREA',
      'CONSERVATION_AREA',
    ],
    {
      message:
        'protectionType must be one of: NATIONAL_PARK, WILDLIFE_REFUGE, WILDERNESS_AREA, MARINE_PROTECTED_AREA, CONSERVATION_AREA',
    },
  )
  protectionType?: string;

  /**
   * Filter by protection status
   */
  @IsOptional()
  @IsEnum(['PROPOSED', 'ACTIVE', 'EXPIRED'], {
    message: 'protectionStatus must be one of: PROPOSED, ACTIVE, EXPIRED',
  })
  protectionStatus?: string;
}
