/**
 * RootController — GET /
 *
 * Production APIs usually expose a small info response at `/` so:
 *  - Browsers / load balancers don't hit a 404
 *  - Devs see where health + API routes live
 *
 * Not wrapped by ResponseTransformInterceptor (@SkipTransform).
 */
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Public } from '@src/common/decorators/public.decorator';
import { SkipTransform } from '@src/common/decorators/skip-transform.decorator';

@ApiTags('Root')
@Controller()
export class AppController {
  constructor(private readonly configService: ConfigService) {}

  @Public()
  @SkipTransform()
  @Get()
  @ApiOperation({ summary: 'API root — service info & entry points' })
  getRoot() {
    const serverType = this.configService.get<string>('SERVER_TYPE') || 'app';
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';
    const isProduction = nodeEnv === 'production';

    return {
      name: 'NestJS API Boilerplate',
      version: '0.0.1',
      status: 'UP',
      serverType,
      environment: nodeEnv,
      apiPrefix: '/api/v1',
      endpoints: {
        health: '/health',
        ...(isProduction
          ? {}
          : { swagger: '/api/docs', apiDocsJson: '/api/docs-json' }),
        users: '/api/v1/users/me',
        auth: '/api/v1/auth',
      },
      message:
        'API is running. Use /health for probes and /api/v1/... for business routes.',
    };
  }
}
