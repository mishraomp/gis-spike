import { Module } from '@nestjs/common';
import { ProtectedAreasController } from './protected-areas.controller';
import { ProtectedAreasService } from './protected-areas.service';
import { DatabaseModule } from '../database/database.module';

/**
 * Module for managing protected areas
 * Provides OGC API - Features endpoints
 */
@Module({
  imports: [DatabaseModule],
  controllers: [ProtectedAreasController],
  providers: [ProtectedAreasService],
  exports: [ProtectedAreasService],
})
export class ProtectedAreasModule {}
