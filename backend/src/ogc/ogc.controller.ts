import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Public } from '../common/decorators/public.decorator';

/**
 * Controller for OGC API - Features Part 1: Core
 * Implements landing page, conformance, and collections endpoints
 * All endpoints are PUBLIC - no authentication required
 */
@ApiTags('OGC API - Features')
@Controller()
export class OGCController {
  constructor(private configService: ConfigService) {}

  /**
   * GET / - Landing page
   * Returns basic API metadata and links to key resources
   * PUBLIC ENDPOINT - No authentication required
   */
  @Get()
  @Public()
  @ApiOperation({
    summary: 'Landing page (Public)',
    description:
      'Get API metadata and links to key resources. This endpoint is publicly accessible and does not require authentication.',
  })
  @ApiResponse({ status: 200, description: 'API landing page' })
  getLandingPage() {
    const baseUrl =
      this.configService.get<string>('apiUrl') || 'http://localhost:3000';

    return {
      title: 'Protected Lands GIS API',
      description:
        'OGC API - Features implementation for viewing and managing protected areas',
      links: [
        {
          href: `${baseUrl}/`,
          rel: 'self',
          type: 'application/json',
          title: 'This document',
        },
        {
          href: `${baseUrl}/conformance`,
          rel: 'conformance',
          type: 'application/json',
          title: 'Conformance declaration',
        },
        {
          href: `${baseUrl}/collections`,
          rel: 'data',
          type: 'application/json',
          title: 'Collections',
        },
        {
          href: `${baseUrl}/api`,
          rel: 'service-desc',
          type: 'application/vnd.oai.openapi+json;version=3.0',
          title: 'API definition (OpenAPI 3.0)',
        },
      ],
    };
  }

  /**
   * GET /conformance - Conformance declaration
   * Lists conformance classes that this API implements
   * PUBLIC ENDPOINT - No authentication required
   */
  @Get('conformance')
  @Public()
  @ApiOperation({
    summary: 'Conformance declaration (Public)',
    description:
      'Lists OGC API conformance classes that this API implements. This endpoint is publicly accessible and does not require authentication.',
  })
  @ApiResponse({ status: 200, description: 'Conformance classes' })
  getConformance() {
    return {
      conformsTo: [
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/core',
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/oas30',
        'http://www.opengis.net/spec/ogcapi-features-1/1.0/conf/geojson',
      ],
    };
  }

  /**
   * GET /collections - Collections list
   * Returns list of available feature collections
   * PUBLIC ENDPOINT - No authentication required
   */
  @Get('collections')
  @Public()
  @ApiOperation({
    summary: 'Get collections list (Public)',
    description:
      'Returns list of available feature collections. This endpoint is publicly accessible and does not require authentication.',
  })
  @ApiResponse({ status: 200, description: 'List of collections' })
  getCollections() {
    const baseUrl =
      this.configService.get<string>('apiUrl') || 'http://localhost:3000';

    return {
      collections: [
        {
          id: 'protected-areas',
          title: 'Protected Areas',
          description:
            'Protected areas including national parks, wildlife refuges, and conservation areas',
          extent: {
            spatial: {
              bbox: [[-180, -90, 180, 90]],
              crs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
            },
          },
          itemType: 'feature',
          crs: ['http://www.opengis.net/def/crs/OGC/1.3/CRS84'],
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
              title: 'Items (GeoJSON)',
            },
          ],
        },
      ],
      links: [
        {
          href: `${baseUrl}/collections`,
          rel: 'self',
          type: 'application/json',
          title: 'This document',
        },
      ],
    };
  }

  /**
   * GET /collections/:id - Collection metadata
   * Returns metadata for a specific collection
   * PUBLIC ENDPOINT - No authentication required
   */
  @Get('collections/:id')
  @Public()
  @ApiOperation({
    summary: 'Get collection metadata (Public)',
    description:
      'Returns metadata for a specific collection. This endpoint is publicly accessible and does not require authentication.',
  })
  @ApiResponse({ status: 200, description: 'Collection metadata' })
  @ApiResponse({ status: 404, description: 'Collection not found' })
  getCollection(@Param('id') id: string) {
    const baseUrl =
      this.configService.get<string>('apiUrl') || 'http://localhost:3000';

    if (id !== 'protected-areas') {
      return {
        code: 'NotFound',
        description: `Collection '${id}' not found`,
      };
    }

    return {
      id: 'protected-areas',
      title: 'Protected Areas',
      description:
        'Protected areas including national parks, wildlife refuges, and conservation areas',
      extent: {
        spatial: {
          bbox: [[-180, -90, 180, 90]],
          crs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84',
        },
      },
      itemType: 'feature',
      crs: ['http://www.opengis.net/def/crs/OGC/1.3/CRS84'],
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
          title: 'Items (GeoJSON)',
        },
      ],
    };
  }
}
