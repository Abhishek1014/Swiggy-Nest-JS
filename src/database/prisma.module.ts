/**
 * ============================================================================
 * prisma.module.ts — DATABASE MODULE
 * ============================================================================
 * Makes PrismaService available everywhere (@Global).
 * Inject PrismaService in any service constructor — no need to re-import.
 *
 *   constructor(private readonly prisma: PrismaService) {}
 * ============================================================================
 */
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
