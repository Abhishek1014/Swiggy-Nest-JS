/**
 * ============================================================================
 * HEALTH MODULE — liveness / readiness
 * ============================================================================
 * GET /health (no /api/v1 prefix) — used by load balancers & DevOps.
 * Public + SkipTransform so the payload stays raw and unauthenticated.
 * ============================================================================
 */
import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
