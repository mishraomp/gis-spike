import { Controller, Get } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AppService } from './app.service';

/**
 * App Controller
 * PROTECTED ENDPOINTS - Requires JWT Bearer token authentication
 */
@ApiTags('Application')
@ApiBearerAuth()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * GET / - Hello endpoint
   * PROTECTED ENDPOINT - Requires authentication
   */
  @Get()
  @ApiOperation({
    summary: 'Hello endpoint (Protected)',
    description:
      'Returns a hello message. This endpoint requires JWT Bearer token authentication.',
  })
  @ApiResponse({ status: 200, description: 'Hello message' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Missing or invalid token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
