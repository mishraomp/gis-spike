import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  ProtectedAreasService,
  type OGCFeatureCollection,
} from './protected-areas.service';
import { GetFeaturesDto } from './dto/get-features.dto';
import { Public } from '../common/decorators/public.decorator';

/**
 * Controller for OGC API - Features endpoints for protected areas
 * Implements: OGC API - Features - Part 1: Core
 */
@ApiTags('OGC API - Features')
@Controller('collections/protected-areas')
export class ProtectedAreasController {
  constructor(private readonly protectedAreasService: ProtectedAreasService) {}

  /**
   * GET /collections/protected-areas/items
   * Returns protected areas as GeoJSON FeatureCollection
   * PUBLIC ENDPOINT - No authentication required
   */
  @Get('items')
  @Public()
  @ApiOperation({
    summary: 'Get protected areas as GeoJSON (Public)',
    description:
      'Returns protected areas as GeoJSON FeatureCollection. Supports bbox, pagination, and filtering. This endpoint is publicly accessible and does not require authentication.',
  })
  @ApiResponse({
    status: 200,
    description: 'GeoJSON FeatureCollection of protected areas',
  })
  getFeatures(@Query() dto: GetFeaturesDto): Promise<OGCFeatureCollection> {
    return this.protectedAreasService.findAll(dto);
  }

  /* Example of a PROTECTED endpoint (for future implementation):
   *
   * @Post('items')
   * @Roles('admin')
   * @ApiBearerAuth()
   * @ApiOperation({
   *   summary: 'Create protected area (Protected - Admin only)',
   *   description: 'Creates a new protected area. Requires JWT Bearer token with admin role.',
   * })
   * @ApiResponse({ status: 201, description: 'Protected area created successfully' })
   * @ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid token' })
   * @ApiResponse({ status: 403, description: 'Forbidden - Requires admin role' })
   * createProtectedArea(@Body() dto: CreateProtectedAreaDto) {
   *   return this.protectedAreasService.create(dto);
   * }
   */
}
