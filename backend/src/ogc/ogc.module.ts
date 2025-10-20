import { Module } from '@nestjs/common';
import { OGCController } from './ogc.controller';

/**
 * Module for OGC API - Features Part 1: Core endpoints
 * Provides landing page, conformance, and collections metadata
 */
@Module({
  controllers: [OGCController],
})
export class OGCModule {}
