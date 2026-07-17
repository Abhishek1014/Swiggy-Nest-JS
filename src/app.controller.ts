import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@src/common/decorators/public.decorator';

@ApiTags('Health Check')
@Controller()
export class AppController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'API Health Check' })
  healthCheck() {
    return {
      status: 'UP',
      timestamp: new Date().toISOString(),
      message: 'API is running',
    };
  }
}
