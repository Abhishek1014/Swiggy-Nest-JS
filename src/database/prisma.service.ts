/**
 * ============================================================================
 * prisma.service.ts — DATABASE CLIENT
 * ============================================================================
 * Thin Nest wrapper around Prisma Client (PostgreSQL via pg pool).
 *
 * Lifecycle:
 *  - onModuleInit  → connect
 *  - onModuleDestroy → disconnect + close pool
 *
 * Team tip:
 *  - Prefer this service over creating new PrismaClient instances
 *  - Schema lives in prisma/schema.prisma — run migrate after changes
 *  - Soft-delete: filter deletedAt: null on User queries
 * ============================================================================
 */
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly pool: Pool;

  constructor(configService: ConfigService) {
    const connectionString = configService.getOrThrow<string>('DATABASE_URL');
    const pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
    });
    const adapter = new PrismaPg(pool);

    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
