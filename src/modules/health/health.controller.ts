/**
 * HealthController — public probe endpoint.
 * @Public → no JWT | @SkipTransform → no {statusCode,message,data} wrapper
 */
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@src/common/decorators/public.decorator';
import { SkipTransform } from '@src/common/decorators/skip-transform.decorator';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @SkipTransform()
  @Get()
  @ApiOperation({ summary: 'Liveness / readiness probe' })
  check() {
    return this.healthService.check();
  }
}
