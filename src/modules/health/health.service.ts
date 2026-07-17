/**
 * HealthService — checks API + database connectivity.
 * Returns DEGRADED (not crash) if DB is down so orchestrators can still read status.
 */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@src/database/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check() {
    let database: 'up' | 'down' = 'up';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'down';
    }

    return {
      status: database === 'up' ? 'UP' : 'DEGRADED',
      database,
      timestamp: new Date().toISOString(),
      message: 'API is running',
    };
  }
}
